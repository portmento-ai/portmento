import json
import logging
import time
from datetime import datetime, timezone
from typing import Any, AsyncIterator, Dict, List, Optional, Tuple

from agents import Agent, ModelSettings, Runner
from agents.extensions.memory.sqlalchemy_session import SQLAlchemySession
from agents.stream_events import RawResponsesStreamEvent, RunItemStreamEvent
from agents.tool import FunctionTool
from sqlalchemy.ext.asyncio import create_async_engine

from database.connection import DATABASE_URL
from database.session_metadata import stamp_session_metadata

_async_engine = create_async_engine(
    DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1),
    pool_pre_ping=True,
)
from models.models import Skill
from repositories.skill_repository import SkillRepository
from runner.base import AgentEvent, AgentRunner, AgentRunnerFactory, ErrorEvent, TextDeltaEvent, ToolEndEvent, ToolStartEvent
from services.ToolService import ToolService, ToolSpec

logger = logging.getLogger(__name__)

TOOL_CACHE_TTL_SECONDS = 60
_tool_spec_cache: Dict[str, Tuple[float, List[ToolSpec]]] = {}
_skill_cache: Dict[str, Tuple[float, List[Skill]]] = {}


from runner.prompts import BASE_SYSTEM_PROMPT as _BASE_SYSTEM_PROMPT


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


def _spec_to_function_tool(spec: ToolSpec, bearer_token: Optional[str]) -> FunctionTool:
    """Convert a ToolSpec into an OpenAI Agents SDK FunctionTool."""
    from services.ToolService import ToolService

    # Build a minimal ToolService just to get the executor function
    from database.connection import get_db
    db = get_db()
    tool_service = ToolService(db, bearer_token=bearer_token)
    resolved = tool_service.build_resolved_tools_from_specs([spec])
    execute = resolved[0].execute

    async def on_invoke(ctx: Any, args_json: str) -> str:
        kwargs = json.loads(args_json) if args_json else {}
        result = await execute(**kwargs)
        return str(result)

    return FunctionTool(
        name=spec.name,
        description=spec.description,
        params_json_schema=spec.input_schema,
        on_invoke_tool=on_invoke,
        strict_json_schema=False,  # our schemas aren't OpenAI strict-mode compatible
    )


class OpenAIAgentRunner(AgentRunner):
    def __init__(self, agent: Agent, agent_id: int, end_user_id: int, model: Optional[str] = None, model_provider: Optional[str] = None) -> None:
        self._agent = agent
        self._agent_id = agent_id
        self._end_user_id = end_user_id
        self._model = model
        self._model_provider = model_provider

    def _make_session(self, session_id: str) -> SQLAlchemySession:
        return SQLAlchemySession(
            session_id=session_id,
            engine=_async_engine,
            create_tables=True,
            sessions_table="oai_agent_sessions",
            messages_table="oai_agent_messages",
        )

    async def _stamp_metadata(self, session_id: str) -> None:
        await stamp_session_metadata(session_id, self._agent_id, self._end_user_id, self._model, self._model_provider)

    async def run(self, input: str, session_id: str) -> AsyncIterator[AgentEvent]:  # type: ignore[override]
        session = self._make_session(session_id)
        await self._stamp_metadata(session_id)
        # Track call_id → tool_name so ToolEndEvent can include the name
        pending: Dict[str, str] = {}

        try:
            result = Runner.run_streamed(self._agent, input, session=session)
            async for event in result.stream_events():
                if event.type == "run_item_stream_event":
                    item = event.item

                    if item.type == "tool_call_item":
                        raw = item.raw_item
                        call_id = getattr(raw, "call_id", None) or raw.get("call_id", "")
                        tool_name = getattr(raw, "name", None) or raw.get("name", "")
                        args_str = getattr(raw, "arguments", None) or raw.get("arguments", "{}")
                        pending[call_id] = tool_name
                        try:
                            tool_args = json.loads(args_str) if args_str else {}
                        except json.JSONDecodeError:
                            tool_args = {}
                        yield ToolStartEvent(
                            tool_call_id=call_id,
                            tool_name=tool_name,
                            tool_args=tool_args,
                        )

                    elif item.type == "tool_call_output_item":
                        raw = item.raw_item
                        call_id = getattr(raw, "call_id", None) or raw.get("call_id", "")
                        tool_name = pending.pop(call_id, "")
                        yield ToolEndEvent(tool_call_id=call_id, tool_name=tool_name)

                elif event.type == "raw_response_event":
                    data = event.data
                    # Text delta from chat completions streaming
                    delta = None
                    if hasattr(data, "delta"):
                        d = data.delta
                        if hasattr(d, "content") and isinstance(d.content, list):
                            for part in d.content:
                                if getattr(part, "type", None) == "output_text":
                                    delta = getattr(part, "text", None)
                        elif hasattr(d, "text"):
                            delta = d.text
                    if delta:
                        yield TextDeltaEvent(delta=delta)

        except Exception as e:
            yield ErrorEvent(message=str(e))


class OpenAIAgentRunnerFactory(AgentRunnerFactory):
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
    ) -> OpenAIAgentRunner:
        from database.connection import get_db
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

        skills = _get_cached_skills(tenant_nano_id)
        if skills is None:
            skill_repo = SkillRepository(db)
            skills = skill_repo.get_active_skills(tenant_id)
            _set_cached_skills(tenant_nano_id, skills)
            logger.debug("Skills loaded from DB for tenant %s (%d skills)", tenant_nano_id, len(skills))
        else:
            logger.debug("Skills served from cache for tenant %s (%d skills)", tenant_nano_id, len(skills))

        # Load builtin tools (display tools, time tools)
        from tools.builtin import BUILTIN_TOOLS
        builtin_function_tools = [
            FunctionTool(
                name=name,
                description=description,
                params_json_schema=parameters,
                on_invoke_tool=lambda ctx, args, fn=fn: _invoke_builtin(fn, args),
                strict_json_schema=False,
            )
            for fn, name, description, parameters, _label in BUILTIN_TOOLS
        ]

        tenant_function_tools = [_spec_to_function_tool(spec, bearer_token) for spec in specs]

        current_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        date_context = f"\n\nToday's date is {current_date} (UTC). Use this when resolving relative dates like 'this month', 'today', 'last week'."
        user_context = _build_user_context(user_name, user_email)
        full_system_prompt = _BASE_SYSTEM_PROMPT + system_prompt + date_context + user_context + _build_skills_prompt(skills)

        model_settings = ModelSettings(extra_body={"seed": seed}) if seed is not None else ModelSettings()

        agent = Agent(
            name="assistant",
            instructions=full_system_prompt,
            tools=builtin_function_tools + tenant_function_tools,
            model=model or "gpt-4o-mini",
            model_settings=model_settings,
        )

        return OpenAIAgentRunner(agent, agent_id=agent_id, end_user_id=end_user_id, model=model, model_provider=model_provider)


async def _invoke_builtin(fn: Any, args_json: str) -> str:
    kwargs = json.loads(args_json) if args_json else {}
    result = await fn(**kwargs)
    return str(result)
