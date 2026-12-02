import asyncio
from sqlalchemy import text

from database.connection import engine


async def stamp_session_metadata(
    session_id: str,
    agent_id: int,
    end_user_id: int | None,
    model: str,
    model_provider: str,
) -> None:
    """Upsert a row into agent_sessions_metadata.
    Uses ON CONFLICT DO NOTHING so it only writes once per session.
    """
    def _insert() -> None:
        with engine.begin() as conn:
            conn.execute(text("""
                INSERT INTO agent_sessions_metadata (session_id, agent_id, end_user_id, model, model_provider)
                VALUES (:session_id, :agent_id, :end_user_id, :model, :model_provider)
                ON CONFLICT (session_id) DO NOTHING
            """), {
                "session_id": session_id,
                "agent_id": agent_id,
                "end_user_id": end_user_id,
                "model": model,
                "model_provider": model_provider,
            })

    await asyncio.to_thread(_insert)
