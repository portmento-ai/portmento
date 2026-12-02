import uuid
import logging
from typing import Optional

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from runner.agno_runner import AgnoAgentRunnerFactory
from runner.base import ErrorEvent, TextDeltaEvent
from auth.context import get_auth_context

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1", tags=["Chat"])

_factory = AgnoAgentRunnerFactory()


class ChatRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


@router.post("/chat")
async def chat(request: Request, body: ChatRequest):
    auth_ctx = get_auth_context()
    if not auth_ctx:
        return JSONResponse(content={"error": "Not authenticated"}, status_code=401)

    session_id = body.session_id or str(uuid.uuid4())

    runner = _factory.create(
        tenant_id=auth_ctx.tenant_id,
        tenant_nano_id=auth_ctx.tenant_nano_id,
        bearer_token=auth_ctx.bearer_token,
        system_prompt=auth_ctx.agent_system_prompt,
        agent_id=auth_ctx.agent_id,
        end_user_id=auth_ctx.end_user_id,
        end_user_nano_id=auth_ctx.end_user_nano_id,
        model=auth_ctx.agent_model,
        model_provider=auth_ctx.agent_model_provider,
        user_name=auth_ctx.full_name,
        user_email=auth_ctx.email,
        seed=auth_ctx.agent_seed,
    )

    text_parts = []
    async for event in runner.run(input=body.prompt, session_id=session_id):
        if isinstance(event, TextDeltaEvent):
            text_parts.append(event.delta)
        elif isinstance(event, ErrorEvent):
            logger.error(f"Agent error: {event.message}")
            return JSONResponse(
                content={"error": event.message, "session_id": session_id},
                status_code=500,
            )

    return JSONResponse(content={
        "session_id": session_id,
        "response": "".join(text_parts),
    })
