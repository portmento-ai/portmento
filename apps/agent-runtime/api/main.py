import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routers.agui_router import router as agui_router
from api.routers.chat_router import router as chat_router
from api.routers.health_router import router as health_router
from api.routers.teams_router import router as teams_router
from auth.jwks_client import init_jwks_client, shutdown_jwks_client
from middleware import HeaderCaptureMiddleware
from middleware.asgi_middleware import AuthASGIMiddleware

load_dotenv()

_log_level = os.getenv("LOG_LEVEL", "INFO").upper()
logging.basicConfig(
    level=getattr(logging, _log_level, logging.INFO),
    format="%(asctime)s %(levelname)s:%(name)s:%(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# Initialize JWKS client at module load
init_jwks_client(cache_ttl_seconds=3600)

# Create FastAPI app
app = FastAPI()

# Include routers
app.include_router(agui_router)
app.include_router(chat_router)
app.include_router(health_router)
app.include_router(teams_router)

# Add auth middleware
app.add_middleware(AuthASGIMiddleware)

# Add middleware to capture and forward headers to tool calls
app.add_middleware(HeaderCaptureMiddleware)

# Add CORS middleware last so it is the outermost wrapper and also applies to
# auth failures raised by inner middleware.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_event():
    """Clean up JWKS client on shutdown."""
    shutdown_jwks_client()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", port=8000, reload=True, log_level='info')
