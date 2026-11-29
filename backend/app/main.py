from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import get_db_manager
from app.routers import (
    agents,
    edges,
    events,
    groups,
    ingest,
    memory,
    nodes,
    notes,
    tags,
    workspaces,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    get_db_manager().init_db()
    yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="ResearchGraph API",
        version="1.0.0",
        description=(
            "Backend REST API for Researchdb (workspaces, groups, nodes, edges, tags, notes, agents, "
            "memory, events, and search)."
        ),
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/health", tags=["Health"])
    def health():
        manager = get_db_manager()
        return {"status": "ok", "database_dialect": manager.dialect}

    api_prefix = "/api"
    app.include_router(workspaces.router, prefix=api_prefix)
    app.include_router(groups.router, prefix=api_prefix)
    app.include_router(nodes.router, prefix=api_prefix)
    app.include_router(edges.router, prefix=api_prefix)
    app.include_router(tags.router, prefix=api_prefix)
    app.include_router(notes.router, prefix=api_prefix)
    app.include_router(agents.router, prefix=api_prefix)
    app.include_router(memory.router, prefix=api_prefix)
    app.include_router(events.router, prefix=api_prefix)
    app.include_router(ingest.router, prefix=api_prefix)

    return app


app = create_app()
