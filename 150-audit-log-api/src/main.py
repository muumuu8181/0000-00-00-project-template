from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, Depends, HTTPException, status, Response
from sqlalchemy.ext.asyncio import AsyncSession

from .database import get_db, engine, Base
from .schemas import CreateLog, LogResponse, LogFilter
from .service import create_log_entry, get_logs, export_logs_csv
from .config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # For development convenience, create tables if they don't exist.
    # In production, use Alembic.
    if "sqlite" in settings.DATABASE_URL:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    yield
    # Cleanup if needed


app = FastAPI(
    title="Audit Log API",
    description="Immutable audit log service with cryptographic chaining",
    version="0.1.0",
    lifespan=lifespan,
)


@app.post("/logs", response_model=LogResponse, status_code=status.HTTP_201_CREATED)
async def create_log(log_data: CreateLog, session: AsyncSession = Depends(get_db)):
    """
    Create a new audit log entry.
    The system automatically computes the hash chaining.
    """
    try:
        return await create_log_entry(session, log_data)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to create log entry: {str(e)}"
        )


@app.get("/logs", response_model=List[LogResponse])
async def list_logs(
    filter_params: LogFilter = Depends(),
    limit: int = 100,
    offset: int = 0,
    session: AsyncSession = Depends(get_db),
):
    """
    List audit logs with optional filtering.
    """
    return await get_logs(session, filter_params, limit, offset)


@app.get("/export")
async def export_logs(
    filter_params: LogFilter = Depends(), session: AsyncSession = Depends(get_db)
):
    """
    Export filtered logs to CSV.
    """
    csv_content = await export_logs_csv(session, filter_params)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=audit_logs.csv"},
    )


@app.get("/health")
async def health_check():
    return {"status": "ok"}
