import logging
import time
from datetime import datetime, timezone
from typing import AsyncIterator, Dict, List, Optional, Tuple
from sqlalchemy.orm import make_transient

from agno.agent import (
    Agent,
    RunContentEvent,
    RunErrorEvent,
    ToolCallCompletedEvent,
    ToolCallStartedEvent,
)
from agno.db.postgres import PostgresDb
from agno.models.anthropic import Claude
from agno.models.openai import OpenAIResponses

from adapters.agno_toolkit import DynamicToolkit
from runner.base import AgentEvent, AgentRunner, AgentRunnerFactory, ErrorEvent, TextDeltaEvent, ToolEndEvent, ToolStartEvent
from database.connection import get_db, DATABASE_URL
from models.models import Skill
from repositories.skill_repository import SkillRepository
from services.ToolService import ToolService, ToolSpec

logger = logging.getLogger(__name__)

_DEFAULT_MODEL = "gpt-4o-mini"
_DEFAULT_MODEL_PROVIDER = "openai"


def _resolve_agno_model(model: Optional[str], model_provider: Optional[str], seed: Optional[int] = None):
    provider = (model_provider or _DEFAULT_MODEL_PROVIDER).lower()
    model_id = model or _DEFAULT_MODEL
    if provider == "openai":
        extra_body = {"seed": seed} if seed is not None else None
        return OpenAIResponses(id=model_id, extra_body=extra_body)
    if provider == "anthropic":
        return Claude(id=model_id)
    logger.warning("Unknown model_provider '%s', falling back to OpenAI", provider)
    extra_body = {"seed": seed} if seed is not None else None
    return OpenAIResponses(id=model_id, extra_body=extra_body)


import os

TOOL_CACHE_TTL_SECONDS = int(os.getenv("TOOL_CACHE_TTL_SECONDS", "60"))
_tool_spec_cache: Dict[str, Tuple[float, List[ToolSpec]]] = {}
_skill_cache: Dict[str, Tuple[float, List[Skill]]] = {}


from runner.prompts import BASE_SYSTEM_PROMPT as _BASE_SYSTEM_PROMPT

_agent_storage = PostgresDb(
    db_url=DATABASE_URL,
    session_table="agent_sessions",
    memory_table="agent_memories",
    create_schema=True,
    db_schema="public"
)
_agent_storage._create_all_tables()


def _get_cached_specs(tenant_nano_id: str) -> Optional[List[ToolSpec]]:
    entry = _tool_spec_cache.get(tenant_nano_id)
    if entry and (time.monotonic() - entry[0]) < TOOL_CACHE_TTL_SECONDS:
        return entry[1]
    return None


def _set_cached_specs(tenant_nano_id: str, specs: List[ToolSpec]) -> None:
    _tool_spec_cache[tenant_nano_id] = (time.monotonic(), specs)


def _get_cached_skills(tenant_nano_id: str) -> Optional[List[Skill]]:
    entry = _skill_cache.get(tenant_nano_id)
    if entry and (time.monotonic() - entry[0]) < TOOL_CACHE_TTL_SECONDS:
        return entry[1]
    return None


def _set_cached_skills(tenant_nano_id: str, skills: List[Skill]) -> None:
    _skill_cache[tenant_nano_id] = (time.monotonic(), skills)


def _build_user_context(user_name: Optional[str], user_email: Optional[str]) -> str:
    parts = []
    if user_name:
        parts.append(f"Name: {user_name}")
    if user_email:
        parts.append(f"Email: {user_email}")
    if not parts:
        return ""
    return "\n\nCurrent user:\n" + "\n".join(parts)


def _build_skills_prompt(skills: List[Skill]) -> str:
    if not skills:
        return ""
    lines = ["\n\n## Available Skills", "Call `load_skill(name)` to get full instructions before using a skill.", ""]
    for skill in skills:
        desc = f": {skill.description}" if skill.description else ""
        lines.append(f"- **{skill.name}**{desc}")
    return "\n".join(lines)


class AgnoAgentRunner(AgentRunner):
    def __init__(self, agent: Agent, agent_id: int, end_user_id: Optional[int], end_user_nano_id: str, model: Optional[str] = None, model_provider: Optional[str] = None) -> None:
        self._agent = agent
        self._agent_id = agent_id
        self._end_user_id = end_user_id
        self._end_user_nano_id = end_user_nano_id
        self._model = model
        self._model_provider = model_provider

    async def run(self, input: str, session_id: str, images: Optional[list] = None) -> AsyncIterator[AgentEvent]:
        from database.session_metadata import stamp_session_metadata
        await stamp_session_metadata(session_id, self._agent_id, self._end_user_id, self._model, self._model_provider)
        async for chunk in self._agent.arun(
            input=input,
            session_id=session_id,
            user_id=self._end_user_nano_id,
            stream=True,
            stream_events=True,
            images=images,
        ):
            if isinstance(chunk, ToolCallStartedEvent) and chunk.tool:
                yield ToolStartEvent(
                    tool_call_id=chunk.tool.tool_call_id,
                    tool_name=chunk.tool.tool_name,
                    tool_args=chunk.tool.tool_args,
                )
            elif isinstance(chunk, ToolCallCompletedEvent) and chunk.tool:
                yield ToolEndEvent(
                    tool_call_id=chunk.tool.tool_call_id,
                    tool_name=chunk.tool.tool_name,
                )
            elif isinstance(chunk, RunErrorEvent):
                yield ErrorEvent(message=chunk.content)
            elif isinstance(chunk, RunContentEvent) and chunk.content:
                yield TextDeltaEvent(delta=chunk.content)


class AgnoAgentRunnerFactory(AgentRunnerFactory):
    def __init__(self) -> None:
        self.last_specs: Optional[List[ToolSpec]] = None

    def get_cached_specs(self, tenant_nano_id: str) -> Optional[List[ToolSpec]]:
        return _get_cached_specs(tenant_nano_id)

    def create(
        self,
        tenant_id: int,
        tenant_nano_id: str,
        bearer_token: str,
        system_prompt: str,
        agent_id: int,
        end_user_id: int,
        end_user_nano_id: str,
        model: Optional[str] = None,
        model_provider: Optional[str] = None,
        user_name: Optional[str] = None,
        user_email: Optional[str] = None,
        seed: Optional[int] = None,
    ) -> AgnoAgentRunner:
        db = get_db()

        specs = _get_cached_specs(tenant_nano_id)
        if specs is None:
            tool_service = ToolService(db, bearer_token=bearer_token)
            try:
                specs = tool_service.load_tool_specs_by_nano_id(tenant_nano_id)
            except ValueError:
                specs = []
            _set_cached_specs(tenant_nano_id, specs)
            logger.debug("Tool specs loaded from DB for tenant %s (%d tools)", tenant_nano_id, len(specs))
        else:
            logger.debug("Tool specs served from cache for tenant %s (%d tools)", tenant_nano_id, len(specs))

        self.last_specs = specs

        skills = _get_cached_skills(tenant_nano_id)
        if skills is None:
            skill_repo = SkillRepository(db)
            skills = skill_repo.get_active_skills(tenant_id)
            # Detach from session so cached instances don't trigger
            # lazy-load errors when accessed after the session closes.
            for s in skills:
                # Access columns to ensure they're loaded before detaching
                _ = s.name, s.description, s.content
                db.expunge(s)
                make_transient(s)
            _set_cached_skills(tenant_nano_id, skills)
            logger.debug("Skills loaded from DB for tenant %s (%d skills)", tenant_nano_id, len(skills))
        else:
            logger.debug("Skills served from cache for tenant %s (%d skills)", tenant_nano_id, len(skills))

        current_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        date_context = (f"\n\nToday's date is {current_date} (UTC). Use this when resolving relative dates like 'this "
                        f"month', 'today', 'last week'.")
        user_context = _build_user_context(user_name, user_email)
        full_system_prompt = _BASE_SYSTEM_PROMPT + system_prompt + date_context + user_context + _build_skills_prompt(skills)

        toolkit = DynamicToolkit(
            tenant_nano_id=tenant_nano_id,
            tenant_id=tenant_id,
            db=db,
            bearer_token=bearer_token,
            cached_specs=specs,
            skills=skills if skills else None,
        )

        resolved_model = _resolve_agno_model(model, model_provider, seed=seed)

        agent = Agent(
            model=resolved_model,
            description=full_system_prompt,
            instructions=full_system_prompt,
            tools=[toolkit],
            add_history_to_context=True,
            num_history_runs=10,
            db=_agent_storage,
            update_memory_on_run=True,
            debug_mode=False,
            telemetry=False,
        )

        return AgnoAgentRunner(agent, agent_id=agent_id, end_user_id=end_user_id, end_user_nano_id=end_user_nano_id, model=model, model_provider=model_provider)
