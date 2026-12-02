"""
Microsoft Teams bot webhook endpoint (spike).

Teams sends a Bot Framework Activity object on each message.
We run the agent and reply inline via the Bot Framework REST API.
"""

import logging
import os
import uuid

import httpx
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

from runner.agno_runner import AgnoAgentRunnerFactory
from runner.base import ErrorEvent, TextDeltaEvent

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/v1/teams", tags=["Teams"])

_factory = AgnoAgentRunnerFactory()

# Hardcoded config for the spike – set these env vars or change the defaults
TEAMS_TENANT_ID = int(os.getenv("TEAMS_TENANT_ID", "1"))
TEAMS_TENANT_NANO_ID = os.getenv("TEAMS_TENANT_NANO_ID", "test_tenant_001")
TEAMS_AGENT_ID = int(os.getenv("TEAMS_AGENT_ID", "1"))
TEAMS_AGENT_SYSTEM_PROMPT = os.getenv("TEAMS_AGENT_SYSTEM_PROMPT", "You are a helpful supply chain assistant.")
TEAMS_AGENT_MODEL = os.getenv("TEAMS_AGENT_MODEL", "gpt-4o")
TEAMS_AGENT_MODEL_PROVIDER = os.getenv("TEAMS_AGENT_MODEL_PROVIDER", "openai")

# Bot Framework app credentials (from Azure Bot registration)
TEAMS_APP_ID = os.getenv("TEAMS_APP_ID", "740bd783-8bdf-4611-a740-89f31cd64e21")
TEAMS_APP_SECRET = os.getenv("TEAMS_APP_SECRET", "")
TEAMS_MS_TENANT_ID = os.getenv("TEAMS_MS_TENANT_ID", "")


# --- Bot Framework Activity models (subset) ---

class ChannelAccount(BaseModel):
    id: str
    name: Optional[str] = None
    aadObjectId: Optional[str] = None


class ConversationAccount(BaseModel):
    id: str
    name: Optional[str] = None
    conversationType: Optional[str] = None
    tenantId: Optional[str] = None
    isGroup: Optional[bool] = None


class Activity(BaseModel):
    type: str
    id: Optional[str] = None
    timestamp: Optional[str] = None
    serviceUrl: Optional[str] = None
    channelId: Optional[str] = None
    from_field: Optional[ChannelAccount] = None
    conversation: Optional[ConversationAccount] = None
    recipient: Optional[ChannelAccount] = None
    text: Optional[str] = None
    textFormat: Optional[str] = None
    locale: Optional[str] = None
    channelData: Optional[Dict[str, Any]] = None
    value: Optional[Any] = None
    attachments: Optional[List[Any]] = None

    class Config:
        # "from" is a reserved keyword in Python, so Teams JSON uses "from"
        # but we map it to from_field
        populate_by_name = True

    def __init__(self, **data):
        # Remap "from" key to "from_field"
        if "from" in data:
            data["from_field"] = data.pop("from")
        super().__init__(**data)


async def _get_bot_token() -> Optional[str]:
    """Get an OAuth token from the Bot Framework to send replies."""
    if not TEAMS_APP_ID or not TEAMS_APP_SECRET:
        logger.warning("TEAMS_APP_ID/TEAMS_APP_SECRET not set, skipping reply auth")
        return None

    ms_tenant = TEAMS_MS_TENANT_ID or "botframework.com"
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"https://login.microsoftonline.com/{ms_tenant}/oauth2/v2.0/token",
            data={
                "grant_type": "client_credentials",
                "client_id": TEAMS_APP_ID,
                "client_secret": TEAMS_APP_SECRET,
                "scope": "https://api.botframework.com/.default",
            },
        )
        resp.raise_for_status()
        return resp.json()["access_token"]


async def _send_reply(service_url: str, conversation_id: str, activity_id: str, text: str):
    """Send a reply back to the Teams conversation."""
    token = await _get_bot_token()
    url = f"{service_url.rstrip('/')}/v3/conversations/{conversation_id}/activities/{activity_id}"

    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    reply = {
        "type": "message",
        "text": text,
        "from": {"id": TEAMS_APP_ID, "name": "Bot"},
    }

    async with httpx.AsyncClient() as client:
        resp = await client.post(url, json=reply, headers=headers)
        if resp.status_code >= 400:
            logger.error("Failed to send Teams reply: %s %s", resp.status_code, resp.text)
        else:
            logger.info("Teams reply sent successfully")


@router.post("/webhook")
async def teams_webhook(request: Request):
    """
    Receives Bot Framework Activity from MS Teams.

    Example incoming payload:
    {
        "type": "message",
        "id": "activity-id",
        "timestamp": "2026-06-16T10:00:00Z",
        "serviceUrl": "https://smba.trafficmanager.net/teams/",
        "channelId": "msteams",
        "from": { "id": "29:user-id", "name": "John Doe", "aadObjectId": "aad-oid" },
        "conversation": { "id": "conv-id", "tenantId": "ms-tenant-id" },
        "recipient": { "id": "28:bot-id", "name": "MyBot" },
        "text": "Hello bot!",
        "textFormat": "plain"
    }
    """
    body = await request.json()
    activity = Activity(**body)

    # Only handle message activities
    if activity.type != "message":
        logger.info("Ignoring non-message activity type: %s", activity.type)
        return JSONResponse(content={"status": "ignored"}, status_code=200)

    prompt = (activity.text or "").strip()
    if not prompt:
        return JSONResponse(content={"status": "empty"}, status_code=200)

    # Use Teams user ID as a stable session key
    user_id = activity.from_field.id if activity.from_field else "unknown"
    user_name = activity.from_field.name if activity.from_field else None
    conversation_id = activity.conversation.id if activity.conversation else str(uuid.uuid4())

    # Use conversation ID as session_id so history persists per conversation
    session_id = f"teams-{conversation_id}"

    # No end_user in DB for the spike
    end_user_id = None
    end_user_nano_id = f"teams-{user_id}"

    runner = _factory.create(
        tenant_id=TEAMS_TENANT_ID,
        tenant_nano_id=TEAMS_TENANT_NANO_ID,
        bearer_token="",  # no bearer token for Teams
        system_prompt=TEAMS_AGENT_SYSTEM_PROMPT,
        agent_id=TEAMS_AGENT_ID,
        end_user_id=end_user_id,
        end_user_nano_id=end_user_nano_id,
        model=TEAMS_AGENT_MODEL,
        model_provider=TEAMS_AGENT_MODEL_PROVIDER,
        user_name=user_name,
        user_email=None,
    )

    # Run agent and collect response
    text_parts = []
    async for event in runner.run(input=prompt, session_id=session_id):
        if isinstance(event, TextDeltaEvent):
            text_parts.append(event.delta)
        elif isinstance(event, ErrorEvent):
            logger.error("Agent error: %s", event.message)
            text_parts.append("Sorry, something went wrong.")
            break

    response_text = "".join(text_parts) or "I didn't have a response for that."

    # Send reply back to Teams
    if activity.serviceUrl and activity.conversation and activity.id:
        await _send_reply(activity.serviceUrl, conversation_id, activity.id, response_text)

    # Teams expects 200 OK
    return JSONResponse(content={"status": "ok"}, status_code=200)
