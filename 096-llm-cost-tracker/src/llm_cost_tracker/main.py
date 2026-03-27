from contextlib import asynccontextmanager
from typing import List, AsyncGenerator, Any, cast

import httpx
from fastapi import FastAPI, Depends, HTTPException, Header, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from .config import settings
from .database import get_db, init_db
from .service import Service
from .models import Project
from .schemas import ProjectCreate, ProjectResponse

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    await init_db()
    yield

app = FastAPI(title="LLM Cost Tracker", lifespan=lifespan)

async def get_service(db: AsyncSession = Depends(get_db)) -> Service:
    return Service(db)

async def get_current_project(
    x_project_name: str = Header(..., alias="X-Project-Name"),
    service: Service = Depends(get_service)
) -> Project:
    project = await service.get_project_by_name(x_project_name)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Project '{x_project_name}' not found. Create it first."
        )
    return project

@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}

# Management Endpoints

@app.post("/projects", response_model=ProjectResponse)
async def create_project(
    project_in: ProjectCreate,
    service: Service = Depends(get_service)
) -> Project:
    existing = await service.get_project_by_name(project_in.name)
    if existing:
        raise HTTPException(status_code=400, detail="Project already exists")

    project = await service.create_project(project_in.name, project_in.budget_limit)
    return project

@app.get("/projects", response_model=List[ProjectResponse])
async def list_projects(service: Service = Depends(get_service)) -> List[Project]:
    return await service.list_projects()

# Proxy Endpoints

@app.post("/v1/chat/completions", response_model=None)
async def openai_proxy(
    request: Request,
    project: Project = Depends(get_current_project),
    service: Service = Depends(get_service)
) -> dict[str, Any] | Response:
    if not await service.check_budget(project):
        raise HTTPException(status_code=402, detail="Budget exceeded for this project.")

    body = await request.json()
    model = body.get("model", "unknown")

    if body.get("stream"):
        raise HTTPException(status_code=400, detail="Streaming is not supported in this version.")

    # Determine Auth Header
    auth_header = request.headers.get("Authorization")
    if not auth_header and settings.OPENAI_API_KEY:
        auth_header = f"Bearer {settings.OPENAI_API_KEY}"

    if not auth_header:
        raise HTTPException(status_code=401, detail="Missing Authorization header or server-side API key.")

    headers = {
        "Authorization": auth_header,
        "Content-Type": "application/json",
    }

    # Forward to OpenAI
    url = "https://api.openai.com/v1/chat/completions"

    async with httpx.AsyncClient() as client:
        try:
            upstream_res = await client.post(url, json=body, headers=headers, timeout=60.0)
        except httpx.RequestError as e:
             raise HTTPException(status_code=502, detail=f"Upstream error: {e}")

    if upstream_res.status_code != 200:
        # Pass through error
        return Response(content=upstream_res.content, status_code=upstream_res.status_code, media_type="application/json")

    data = cast(dict[str, Any], upstream_res.json())

    # Extract usage
    usage = data.get("usage", {})
    input_tokens = usage.get("prompt_tokens", 0)
    output_tokens = usage.get("completion_tokens", 0)

    await service.log_usage(project.id, model, input_tokens, output_tokens)

    return data


@app.post("/v1/messages", response_model=None)
async def anthropic_proxy(
    request: Request,
    project: Project = Depends(get_current_project),
    service: Service = Depends(get_service)
) -> dict[str, Any] | Response:
    # Anthropic Messages API
    if not await service.check_budget(project):
        raise HTTPException(status_code=402, detail="Budget exceeded for this project.")

    body = await request.json()
    model = body.get("model", "unknown")

    if body.get("stream"):
        raise HTTPException(status_code=400, detail="Streaming is not supported in this version.")

    # Auth: Anthropic uses x-api-key header usually, but SDK might send it differently.
    # Standard: x-api-key: ...

    api_key = request.headers.get("x-api-key")
    if not api_key and settings.ANTHROPIC_API_KEY:
        api_key = settings.ANTHROPIC_API_KEY

    if not api_key:
         raise HTTPException(status_code=401, detail="Missing x-api-key or server-side API key.")

    headers = {
        "x-api-key": api_key,
        "anthropic-version": request.headers.get("anthropic-version", "2023-06-01"),
        "Content-Type": "application/json",
    }

    url = "https://api.anthropic.com/v1/messages"

    async with httpx.AsyncClient() as client:
        try:
            upstream_res = await client.post(url, json=body, headers=headers, timeout=60.0)
        except httpx.RequestError as e:
             raise HTTPException(status_code=502, detail=f"Upstream error: {e}")

    if upstream_res.status_code != 200:
        return Response(content=upstream_res.content, status_code=upstream_res.status_code, media_type="application/json")

    data = cast(dict[str, Any], upstream_res.json())

    # Extract usage
    usage = data.get("usage", {})
    input_tokens = usage.get("input_tokens", 0)
    output_tokens = usage.get("output_tokens", 0)

    await service.log_usage(project.id, model, input_tokens, output_tokens)

    return data
