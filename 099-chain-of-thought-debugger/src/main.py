from fastapi import FastAPI, WebSocket, Depends, BackgroundTasks, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel
from typing import List, Dict, Any
from contextlib import asynccontextmanager
import logging
import asyncio
import os
from dotenv import load_dotenv

from src.database import get_db, init_db
from src.models import Session, Step
from src.events import manager
from src.callback import DebuggerCallbackHandler
from src.chain import get_chain

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(title="Chain of Thought Debugger", lifespan=lifespan)

# Ensure static directory exists
os.makedirs("src/static", exist_ok=True)
app.mount("/static", StaticFiles(directory="src/static"), name="static")

class RunRequest(BaseModel):
    input_text: str

class RunResponse(BaseModel):
    session_id: str

@app.get("/")
async def root():
    with open("src/static/index.html", "r") as f:
        return HTMLResponse(content=f.read())

async def run_chain_task(session_id: str, input_text: str):
    logger.info(f"Starting chain task for session {session_id}")

    # We need a new DB session for the background task
    async for db in get_db():
        try:
            # Update session status to running
            result = await db.execute(select(Session).where(Session.id == session_id))
            session = result.scalar_one_or_none()
            if not session:
                logger.error(f"Session {session_id} not found in task")
                return

            session.status = "running"
            await db.commit()

            # Setup callback handler
            handler = DebuggerCallbackHandler(session_id, db, manager)

            # Get chain
            chain = get_chain()

            # Run chain
            try:
                # The chain expects a dict with "question" key based on our prompt
                await chain.ainvoke({"question": input_text}, config={"callbacks": [handler]})

                # Update status to completed
                # Re-fetch session to ensure we have latest state if needed, though passing object is okay
                session.status = "completed"
                await db.commit()

            except Exception as e:
                logger.error(f"Chain execution failed: {e}")
                session.status = "failed"
                await db.commit()

            # Broadcast final update
            await manager.broadcast({
                "type": "session_update",
                "session_id": session_id,
                "status": session.status
            })

        except Exception as e:
            logger.error(f"Error in background task: {e}")
        finally:
            # DB session will be closed by get_db context manager when we break/return
            pass
        break

@app.post("/api/run", response_model=RunResponse)
async def run_chain_endpoint(req: RunRequest, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    session = Session(input_text=req.input_text)
    db.add(session)
    await db.commit()
    await db.refresh(session)

    background_tasks.add_task(run_chain_task, session.id, req.input_text)
    return {"session_id": session.id}

@app.get("/api/sessions")
async def get_sessions(db: AsyncSession = Depends(get_db)):
    stmt = select(Session).order_by(Session.created_at.desc())
    result = await db.execute(stmt)
    sessions = result.scalars().all()
    return sessions

@app.get("/api/sessions/{session_id}")
async def get_session_details(session_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(Session).where(Session.id == session_id)
    result = await db.execute(stmt)
    session = result.scalar_one_or_none()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    stmt_steps = select(Step).where(Step.session_id == session_id).order_by(Step.start_time)
    result_steps = await db.execute(stmt_steps)
    steps = result_steps.scalars().all()

    return {
        "session": session,
        "steps": steps
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except Exception:
        manager.disconnect(websocket)
