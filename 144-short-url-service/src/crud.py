from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional, cast

import redis
from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas, utils


def get_url_by_slug(db: Session, slug: str) -> Optional[models.URLItem]:
    return db.query(models.URLItem).filter(models.URLItem.slug == slug).first()


def create_url(db: Session, url: schemas.URLCreate) -> models.URLItem:
    # 1. Generate slug
    slug = ""
    if url.custom_slug:
        # Check if exists
        existing = get_url_by_slug(db, url.custom_slug)
        if existing:
            raise ValueError("Slug already in use")
        slug = url.custom_slug
    else:
        # Generate random unique slug
        for _ in range(10):
            slug = utils.generate_random_slug()
            if not get_url_by_slug(db, slug):
                break
        else:
            raise ValueError("Failed to generate unique slug")

    # 2. Calculate expiry
    expires_at = None
    if url.expires_in_days:
        expires_at = datetime.now(timezone.utc) + timedelta(days=url.expires_in_days)

    # 3. Hash password
    pwd_hash = None
    if url.password:
        pwd_hash = utils.hash_password(url.password)

    # 4. Create DB Item
    db_url = models.URLItem(
        slug=slug,
        target_url=str(url.target_url),
        expires_at=expires_at,
        password_hash=pwd_hash,
    )
    db.add(db_url)
    db.commit()
    db.refresh(db_url)
    return db_url


def record_click(
    db: Session,
    redis_client: redis.Redis[str],
    url_item: models.URLItem,
    ip_address: str,
    user_agent: Optional[str],
) -> None:
    """
    Records a click event.
    Updates Redis counter and saves detailed log to DB.
    """
    # 1. Redis Increment
    redis_key = f"clicks:{url_item.slug}"
    redis_client.incr(redis_key)

    # 2. Parse User Agent & Geo (Mock)
    geo = utils.get_geo_data(ip_address)

    # 3. Log to DB
    click_event = models.ClickEvent(
        url_slug=url_item.slug,
        ip_address=ip_address,
        user_agent=user_agent,
        country=geo.get("country"),
        city=geo.get("city"),
    )
    db.add(click_event)

    # 4. Update total clicks in DB (syncing with Redis or just incrementing)
    url_item.clicks += 1
    db.commit()


def get_url_stats(db: Session, slug: str) -> schemas.StatsResponse:
    url_item = get_url_by_slug(db, slug)
    if not url_item:
        raise ValueError("URL not found")

    # Aggregate daily clicks
    daily_stats = (
        db.query(
            func.date(models.ClickEvent.timestamp).label("date"),
            func.count(models.ClickEvent.id).label("count"),
        )
        .filter(models.ClickEvent.url_slug == slug)
        .group_by(func.date(models.ClickEvent.timestamp))
        .all()
    )

    # Aggregate top countries
    country_stats = (
        db.query(
            models.ClickEvent.country, func.count(models.ClickEvent.id).label("count")
        )
        .filter(models.ClickEvent.url_slug == slug)
        .group_by(models.ClickEvent.country)
        .order_by(func.count(models.ClickEvent.id).desc())
        .limit(10)
        .all()
    )

    return schemas.StatsResponse(
        slug=slug,
        total_clicks=url_item.clicks,
        daily_clicks=[
            schemas.ClickStats(date=str(row.date), count=cast(int, row.count))
            for row in daily_stats
        ],
        top_countries=[
            schemas.CountryStats(
                country=str(row.country or "Unknown"), count=cast(int, row.count)
            )
            for row in country_stats
        ],
    )
