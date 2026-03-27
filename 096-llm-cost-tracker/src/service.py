from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from .models import Project, RequestLog
from .prices import calculate_cost

DEFAULT_BUDGET = 10.0  # $10


async def get_or_create_project(session: AsyncSession, project_id: str) -> Project:
    stmt = select(Project).where(Project.id == project_id)
    result = await session.execute(stmt)
    project = result.scalar_one_or_none()

    if not project:
        project = Project(id=project_id, budget_limit=DEFAULT_BUDGET, current_cost=0.0)
        session.add(project)
        # We commit here to ensure the project exists for subsequent checks
        # In a high-concurrency scenario, this might need better locking or upsert logic
        await session.commit()
        await session.refresh(project)

    return project


async def check_budget_ok(session: AsyncSession, project_id: str) -> bool:
    """Returns True if the project is within budget."""
    project = await get_or_create_project(session, project_id)
    return project.current_cost < project.budget_limit


async def log_transaction(
    session: AsyncSession,
    project_id: str,
    user_id: str | None,
    model: str,
    provider: str,
    input_tokens: int,
    output_tokens: int,
    status_code: int = 200,
) -> RequestLog:
    """Logs the transaction and updates project cost."""

    cost = calculate_cost(model, input_tokens, output_tokens)

    # Re-fetch project to ensure we are updating the latest state
    # Alternatively, use an UPDATE statement for atomic increment
    project = await get_or_create_project(session, project_id)
    project.current_cost += cost

    log = RequestLog(
        project_id=project_id,
        user_id=user_id,
        model=model,
        provider=provider,
        input_tokens=input_tokens,
        output_tokens=output_tokens,
        total_cost=cost,
        status_code=status_code,
    )

    session.add(log)
    await session.commit()
    await session.refresh(log)

    return log
