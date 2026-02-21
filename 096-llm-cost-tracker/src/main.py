from contextlib import asynccontextmanager
from typing import Annotated, Any, AsyncGenerator, Dict

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from rich.console import Console
from sqlalchemy.ext.asyncio import AsyncSession

from .database import get_db, init_db
from .service import check_budget_ok, log_transaction

console = Console()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup
    global http_client
    console.print("[bold green]Starting LLM Cost Tracker Proxy...[/bold green]")
    await init_db()
    http_client = httpx.AsyncClient(timeout=60.0)
    yield
    # Shutdown
    console.print("[bold red]Shutting down...[/bold red]")
    await http_client.aclose()


app = FastAPI(title="LLM Cost Tracker", lifespan=lifespan)

# HTTP Client for proxying - initialized in lifespan
http_client: httpx.AsyncClient = None  # type: ignore


async def get_http_client() -> httpx.AsyncClient:
    return http_client


async def get_project_id(x_project_id: Annotated[str | None, Header()] = None) -> str:
    return x_project_id or "default"


async def get_user_id(x_user_id: Annotated[str | None, Header()] = None) -> str | None:
    return x_user_id


@app.post("/v1/chat/completions")
async def proxy_openai(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    client: Annotated[httpx.AsyncClient, Depends(get_http_client)],
    project_id: Annotated[str, Depends(get_project_id)],
    user_id: Annotated[str | None, Depends(get_user_id)],
) -> Any:
    # 1. Parse Request Body (to get model and stream)
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    model = body.get("model")
    stream = body.get("stream", False)

    if not model:
        raise HTTPException(status_code=400, detail="Model is required")

    if stream:
        raise HTTPException(
            status_code=400, detail="Streaming is not supported in this version."
        )

    # 2. Check Budget
    if not await check_budget_ok(db, project_id):
        raise HTTPException(
            status_code=403, detail=f"Project '{project_id}' has exceeded its budget."
        )

    # 3. Forward Request
    # Construct headers - filter out host, length, etc.
    # Keep auth.
    headers = dict(request.headers)
    headers.pop("host", None)
    headers.pop("content-length", None)

    # If using local .env key, inject it if missing?
    # Usually client provides key.
    # But if we want to force our key:
    # headers["Authorization"] = f"Bearer {settings.OPENAI_API_KEY}"
    # We'll just pass through what the client sent.

    url = "https://api.openai.com/v1/chat/completions"

    try:
        response = await client.post(url, json=body, headers=headers)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Upstream error: {exc}")

    if response.status_code != 200:
        # Pass through error
        return JSONResponse(status_code=response.status_code, content=response.json())

    # 4. Extract Usage
    resp_json = response.json()
    usage = resp_json.get("usage", {})
    prompt_tokens = usage.get("prompt_tokens", 0)
    completion_tokens = usage.get("completion_tokens", 0)

    # 5. Log Transaction
    await log_transaction(
        session=db,
        project_id=project_id,
        user_id=user_id,
        model=model,
        provider="openai",
        input_tokens=prompt_tokens,
        output_tokens=completion_tokens,
        status_code=response.status_code,
    )

    console.print(
        f"[blue]Logged OpenAI request for project {project_id}: {prompt_tokens} -> {completion_tokens} tokens[/blue]"
    )

    return resp_json


@app.post("/v1/messages")
async def proxy_anthropic(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    client: Annotated[httpx.AsyncClient, Depends(get_http_client)],
    project_id: Annotated[str, Depends(get_project_id)],
    user_id: Annotated[str | None, Depends(get_user_id)],
) -> Any:
    # 1. Parse
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    model = body.get("model")
    stream = body.get("stream", False)

    if not model:
        raise HTTPException(status_code=400, detail="Model is required")

    if stream:
        raise HTTPException(status_code=400, detail="Streaming is not supported.")

    # 2. Check Budget
    if not await check_budget_ok(db, project_id):
        raise HTTPException(
            status_code=403, detail=f"Project '{project_id}' has exceeded its budget."
        )

    # 3. Forward
    headers = dict(request.headers)
    headers.pop("host", None)
    headers.pop("content-length", None)

    url = "https://api.anthropic.com/v1/messages"

    try:
        response = await client.post(url, json=body, headers=headers)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"Upstream error: {exc}")

    if response.status_code != 200:
        return JSONResponse(status_code=response.status_code, content=response.json())

    # 4. Extract Usage (Anthropic format: usage: {input_tokens, output_tokens})
    resp_json = response.json()
    usage = resp_json.get("usage", {})
    input_tokens = usage.get("input_tokens", 0)
    output_tokens = usage.get("output_tokens", 0)

    # 5. Log
    await log_transaction(
        session=db,
        project_id=project_id,
        user_id=user_id,
        model=model,
        provider="anthropic",
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        status_code=response.status_code,
    )

    console.print(
        f"[magenta]Logged Anthropic request for project {project_id}: {input_tokens} -> {output_tokens} tokens[/magenta]"
    )

    return resp_json


@app.get("/health")
async def health() -> Dict[str, str]:
    return {"status": "ok"}
