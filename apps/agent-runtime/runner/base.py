from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any, AsyncIterator, Dict, Optional, Union


# ── Agent run events ──────────────────────────────────────────────────────────

@dataclass
class ToolStartEvent:
    tool_call_id: str
    tool_name: str
    tool_args: Optional[Dict[str, Any]]


@dataclass
class ToolEndEvent:
    tool_call_id: str
    tool_name: str


@dataclass
class TextDeltaEvent:
    delta: str


@dataclass
class ErrorEvent:
    message: str


AgentEvent = Union[ToolStartEvent, ToolEndEvent, TextDeltaEvent, ErrorEvent]


# ── Interface ─────────────────────────────────────────────────────────────────

class AgentRunner(ABC):
    @abstractmethod
    async def run(self, input: str, session_id: str, images: Optional[list] = None) -> AsyncIterator[AgentEvent]:
        """Stream agent events for a given user input and session."""


class AgentRunnerFactory(ABC):
    @abstractmethod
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
    ) -> AgentRunner:
        """Create an AgentRunner for a specific tenant request."""
