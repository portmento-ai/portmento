import json
import uuid
import logging
from typing import Dict

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from starlette.responses import Response

from agno.media import Image
from runner.agno_runner import AgnoAgentRunnerFactory
from runner.base import ErrorEvent, TextDeltaEvent, ToolEndEvent, ToolStartEvent
from auth.context import get_auth_context
from services.ToolService import ToolSpec
from tools.builtin import BUILTIN_TOOL_LABELS

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1", tags=["AGUI"])

_factory = AgnoAgentRunnerFactory()


def sse(event: dict) -> str:
    data = json.dumps(event)
    logger.info(f"SSE EVENT: {data[:200]}...")
    return f"data: {data}\n\n"


def _tool_labels(specs: list[ToolSpec]) -> Dict[str, str]:
    return {s.name: s.running_label or s.display_name for s in specs}


def _extract_images(attachments: list) -> list[Image]:
    images = []
    for a in attachments:
        if a.get("kind") == "image" and "base64" in a:
            mime = a.get("mimeType", "image/jpeg")
            images.append(Image(url=f"data:{mime};base64,{a['base64']}"))
    return images


def _copilotkit_parse_message_content(content) -> tuple[str, list[Image]]:
    """
    CopilotKit adapter: extracts text and images from a message content field.

    CopilotKit serializes multimodal messages as an array of typed parts rather
    than passing attachments as a separate field. This adapter normalises both the
    plain-string case (text-only) and the array case (text + binary parts).

    If we move to a native AG-UI integration in the future, this adapter can be
    replaced with direct attachment handling from the AG-UI message envelope.
    """
    if isinstance(content, str):
        return content, []
    if isinstance(content, list):
        text_parts = []
        images = []
        for part in content:
            if not isinstance(part, dict):
                continue
            if part.get("type") == "text":
                text_parts.append(part.get("text", ""))
            elif part.get("type") == "binary":
                mime = part.get("mimeType", "image/jpeg")
                data = part.get("data", "")
                if data:
                    images.append(Image(url=f"data:{mime};base64,{data}"))
        return " ".join(text_parts), images
    return "", []


@router.post("/agui")
async def agent_run(request: Request):
    try:
        return await _agent_run(request)
    except Exception as e:
        logger.exception(f"Unhandled error in /agui: {e}")
        raise


async def _agent_run(request: Request):
    auth_ctx = get_auth_context()
    if not auth_ctx:
        return Response(content="Not authenticated", status_code=401)

    body = await request.json()
    logger.info("Request: threadId=%s runId=%s messages=%d", body.get("threadId"), body.get("runId"), len(body.get("messages", [])))
    thread_id = body.get("threadId", "default")
    run_id = body.get("runId", str(uuid.uuid4()))
    messages = body.get("messages", [])

    last_user_msg = next(
        (m for m in reversed(messages) if m.get("role") == "user"),
        {}
    )
    last_user_message, images = _copilotkit_parse_message_content(last_user_msg.get("content", ""))
    logger.info(f"Last user msg keys: {list(last_user_msg.keys())} | text: {last_user_message[:80]} | images extracted: {len(images)}")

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
    labels = {**BUILTIN_TOOL_LABELS, **_tool_labels(_factory.last_specs or [])}

    async def event_stream():
        yield sse({"type": "RUN_STARTED", "threadId": thread_id, "runId": run_id})
        suppressed_tool_calls: set[str] = set()

        if not last_user_message:
            yield sse({"type": "RUN_FINISHED", "threadId": thread_id, "runId": run_id})
            return

        text_msg_id = str(uuid.uuid4())
        text_started = False

        async for event in runner.run(input=last_user_message, session_id=thread_id, images=images or None):
            logger.info(f"Event type: {type(event).__name__}")

            if isinstance(event, ToolStartEvent):
                # TODO: This is a placeholder — ideally we'd have a generic validation
                # layer for display tools rather than hardcoding checks per tool here.
                # Suppress display tool calls that have invalid/empty data —
                # the backend stub will return an error to the LLM to retry,
                # but we don't want the frontend rendering an empty widget.
                suppress = (
                    event.tool_name == "display_data_table"
                    and isinstance(event.tool_args, dict)
                    and not event.tool_args.get("data")
                )
                if suppress:
                    suppressed_tool_calls.add(event.tool_call_id)
                else:
                    yield sse({
                        "type": "TOOL_CALL_START",
                        "toolCallId": event.tool_call_id,
                        "toolCallName": event.tool_name,
                        "toolCallRunningLabel": labels.get(event.tool_name),
                    })
                    if event.tool_args:
                        yield sse({
                            "type": "TOOL_CALL_ARGS",
                            "toolCallId": event.tool_call_id,
                            "delta": json.dumps(event.tool_args),
                        })

            elif isinstance(event, ToolEndEvent):
                if event.tool_call_id in suppressed_tool_calls:
                    suppressed_tool_calls.discard(event.tool_call_id)
                else:
                    yield sse({
                        "type": "TOOL_CALL_END",
                        "toolCallId": event.tool_call_id,
                        "toolCallName": event.tool_name,
                        "toolCallRunningLabel": labels.get(event.tool_name),
                    })

            elif isinstance(event, ErrorEvent):
                yield sse({
                    "type": "RUN_ERROR",
                    "threadId": thread_id,
                    "runId": run_id,
                    "message": event.message,
                })

            elif isinstance(event, TextDeltaEvent):
                if not text_started:
                    yield sse({"type": "TEXT_MESSAGE_START", "messageId": text_msg_id, "role": "assistant"})
                    text_started = True
                yield sse({"type": "TEXT_MESSAGE_CONTENT", "messageId": text_msg_id, "delta": event.delta})

        if text_started:
            yield sse({"type": "TEXT_MESSAGE_END", "messageId": text_msg_id})

        yield sse({"type": "RUN_FINISHED", "threadId": thread_id, "runId": run_id})

    return StreamingResponse(event_stream(), media_type="text/event-stream")
