from datetime import datetime, timezone

from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src import models


async def get_or_create_service(db: AsyncSession, name: str) -> models.Service:
    """
    Get a service by name or create it if it doesn't exist.

    Args:
        db: Database session.
        name: Name of the service.

    Returns:
        The service object.
    """
    result = await db.execute(select(models.Service).where(models.Service.name == name))
    service = result.scalar_one_or_none()
    if not service:
        service = models.Service(name=name)
        db.add(service)
        await db.commit()
        await db.refresh(service)
    return service


async def get_or_create_environment(db: AsyncSession, name: str) -> models.Environment:
    """
    Get an environment by name or create it if it doesn't exist.

    Args:
        db: Database session.
        name: Name of the environment.

    Returns:
        The environment object.
    """
    result = await db.execute(
        select(models.Environment).where(models.Environment.name == name)
    )
    env = result.scalar_one_or_none()
    if not env:
        env = models.Environment(name=name)
        db.add(env)
        await db.commit()
        await db.refresh(env)
    return env


async def get_latest_config(
    db: AsyncSession, service_name: str, env_name: str
) -> models.ConfigVersion | None:
    """
    Get the latest configuration version for a given service and environment.

    Args:
        db: Database session.
        service_name: Name of the service.
        env_name: Name of the environment.

    Returns:
        The latest config version or None if not found.
    """
    stmt = (
        select(models.ConfigVersion)
        .join(models.Service)
        .join(models.Environment)
        .where(models.Service.name == service_name)
        .where(models.Environment.name == env_name)
        .options(
            selectinload(models.ConfigVersion.service),
            selectinload(models.ConfigVersion.environment),
        )
        .order_by(desc(models.ConfigVersion.version))
        .limit(1)
    )
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def create_config(
    db: AsyncSession, service_name: str, env_name: str, config_data: str
) -> models.ConfigVersion:
    """
    Create a new configuration version.
    Increments the version number automatically.

    Args:
        db: Database session.
        service_name: Name of the service.
        env_name: Name of the environment.
        config_data: Configuration content (JSON/YAML string).

    Returns:
        The newly created config version.
    """
    service = await get_or_create_service(db, service_name)
    env = await get_or_create_environment(db, env_name)

    # Use a simpler query just to get max version, no need to join everything
    # if we just want max version. But sticking to get_latest_config is fine
    # as it's reusable
    latest = await get_latest_config(db, service_name, env_name)
    new_version = (latest.version + 1) if latest else 1

    new_config = models.ConfigVersion(
        service_id=service.id,
        environment_id=env.id,
        version=new_version,
        config_data=config_data,
        created_at=datetime.now(timezone.utc),
    )
    db.add(new_config)
    await db.commit()
    await db.refresh(new_config)

    # We can manually set the relationships since we have the objects,
    # to avoid a fresh query
    new_config.service = service
    new_config.environment = env

    return new_config


async def get_history(
    db: AsyncSession, service_name: str, env_name: str
) -> list[models.ConfigVersion]:
    """
    Get the configuration history for a service and environment.

    Args:
        db: Database session.
        service_name: Name of the service.
        env_name: Name of the environment.

    Returns:
        List of config versions ordered by version descending.
    """
    stmt = (
        select(models.ConfigVersion)
        .join(models.Service)
        .join(models.Environment)
        .where(models.Service.name == service_name)
        .where(models.Environment.name == env_name)
        .options(
            selectinload(models.ConfigVersion.service),
            selectinload(models.ConfigVersion.environment),
        )
        .order_by(desc(models.ConfigVersion.version))
    )
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def rollback_config(
    db: AsyncSession, service_name: str, env_name: str, version: int
) -> models.ConfigVersion | None:
    """
    Rollback to a specific configuration version.
    Creates a new version with the content of the target version.

    Args:
        db: Database session.
        service_name: Name of the service.
        env_name: Name of the environment.
        version: Target version to rollback to.

    Returns:
        The new config version or None if target version not found.
    """
    # Get the target version
    stmt = (
        select(models.ConfigVersion)
        .join(models.Service)
        .join(models.Environment)
        .where(models.Service.name == service_name)
        .where(models.Environment.name == env_name)
        .where(models.ConfigVersion.version == version)
        .options(
            selectinload(models.ConfigVersion.service),
            selectinload(models.ConfigVersion.environment),
        )
    )
    result = await db.execute(stmt)
    target_config = result.scalar_one_or_none()

    if not target_config:
        return None

    # Create new version with old content
    return await create_config(db, service_name, env_name, target_config.config_data)
