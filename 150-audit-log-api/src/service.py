import hashlib
import json
import csv
from io import StringIO
from datetime import datetime, timezone
from typing import List, Dict, Any

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from .models import AuditLog
from .schemas import CreateLog, LogFilter


def compute_hash(
    timestamp: datetime,
    actor: str,
    action: str,
    resource: str,
    details: Dict[str, Any] | None,
    previous_hash: str,
) -> str:
    """
    Computes SHA256 hash for the log entry.
    Format: timestamp_iso|actor|action|resource|details_json|previous_hash
    """
    # Ensure consistent serialization
    details_str = json.dumps(details, sort_keys=True) if details else ""
    timestamp_str = timestamp.isoformat()

    payload = (
        f"{timestamp_str}|{actor}|{action}|{resource}|{details_str}|{previous_hash}"
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _build_filter_query(stmt, filter_params: LogFilter):
    if filter_params.actor:
        stmt = stmt.where(AuditLog.actor == filter_params.actor)
    if filter_params.resource:
        stmt = stmt.where(AuditLog.resource == filter_params.resource)
    if filter_params.start_date:
        stmt = stmt.where(AuditLog.timestamp >= filter_params.start_date)
    if filter_params.end_date:
        stmt = stmt.where(AuditLog.timestamp <= filter_params.end_date)
    return stmt


async def create_log_entry(session: AsyncSession, log_data: CreateLog) -> AuditLog:
    """
    Creates a new audit log entry with cryptographic chaining.
    """
    # Fetch the latest log entry to get the previous hash
    stmt = select(AuditLog).order_by(desc(AuditLog.id)).limit(1)
    result = await session.execute(stmt)
    last_entry = result.scalar_one_or_none()

    previous_hash = last_entry.current_hash if last_entry else "0" * 64

    # We use current UTC time for the timestamp
    timestamp = datetime.now(timezone.utc)

    current_hash = compute_hash(
        timestamp=timestamp,
        actor=log_data.actor,
        action=log_data.action,
        resource=log_data.resource,
        details=log_data.details,
        previous_hash=previous_hash,
    )

    new_log = AuditLog(
        timestamp=timestamp,
        actor=log_data.actor,
        action=log_data.action,
        resource=log_data.resource,
        details=log_data.details,
        previous_hash=previous_hash,
        current_hash=current_hash,
    )

    session.add(new_log)
    await session.commit()
    await session.refresh(new_log)

    return new_log


async def get_logs(
    session: AsyncSession, filter_params: LogFilter, limit: int = 100, offset: int = 0
) -> List[AuditLog]:
    """
    Retrieves logs based on filters.
    """
    stmt = select(AuditLog)
    stmt = _build_filter_query(stmt, filter_params)

    stmt = stmt.order_by(desc(AuditLog.timestamp)).limit(limit).offset(offset)

    result = await session.execute(stmt)
    return list(result.scalars().all())


async def export_logs_csv(session: AsyncSession, filter_params: LogFilter) -> str:
    """
    Exports filtered logs to CSV format.
    """
    stmt = select(AuditLog)
    stmt = _build_filter_query(stmt, filter_params)
    stmt = stmt.order_by(AuditLog.id)  # Export in chronological order usually

    result = await session.execute(stmt)
    logs = result.scalars().all()

    output = StringIO()
    writer = csv.writer(output)

    # Header
    writer.writerow(
        [
            "id",
            "timestamp",
            "actor",
            "action",
            "resource",
            "details",
            "previous_hash",
            "current_hash",
        ]
    )

    for log in logs:
        writer.writerow(
            [
                log.id,
                log.timestamp.isoformat(),
                log.actor,
                log.action,
                log.resource,
                json.dumps(log.details) if log.details else "",
                log.previous_hash,
                log.current_hash,
            ]
        )

    return output.getvalue()
