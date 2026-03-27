from typing import Generator

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.responses import RedirectResponse, StreamingResponse
from redis import Redis
from sqlalchemy.orm import Session

from . import crud, database, models, schemas, utils  # noqa: F401
from .config import settings

# Redis Setup
# We use a sync client because our CRUD is sync (SQLAlchemy)
redis_client = Redis.from_url(settings.redis_url, decode_responses=True)


# Database Dependency
def get_db() -> Generator[Session, None, None]:
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Initialize DB tables
# Importing models ensures they are registered with Base
database.Base.metadata.create_all(bind=database.engine)

app = FastAPI(
    title="Short URL Service",
    description="A URL shortener with analytics and QR code generation.",
    version="0.1.0",
)


@app.post(
    "/shorten",
    response_model=schemas.URLResponse,
    status_code=status.HTTP_201_CREATED,
)
def shorten_url(
    url: schemas.URLCreate, db: Session = Depends(get_db)
) -> schemas.URLResponse:
    """
    Create a shortened URL.

    - **target_url**: The original long URL.
    - **custom_slug**: Optional custom alias.
    - **expires_in_days**: Optional expiry duration.
    - **password**: Optional password for protection.
    """
    try:
        # Create URL item
        # crud.create_url returns URLItem model.
        # Pydantic URLResponse expects 'short_url'.
        # We need to construct the response manually or add a property to the model.
        # Better: Convert to dict and add short_url.

        db_url = crud.create_url(db, url)

        return schemas.URLResponse(
            target_url=str(db_url.target_url),  # type: ignore[arg-type]
            slug=db_url.slug,
            is_active=db_url.is_active,
            clicks=db_url.clicks,
            created_at=db_url.created_at,
            expires_at=db_url.expires_at,
            short_url=f"{settings.api_domain}/{db_url.slug}",
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/{slug}")
def redirect_to_url(
    slug: str,
    request: Request,
    password: str = "",  # Default empty string instead of None
    db: Session = Depends(get_db),
) -> RedirectResponse:
    """
    Redirect to the target URL.

    - **slug**: The short code.
    - **password**: Query parameter if password protected.

    Returns 307 Redirect on success, 404 if not found, 410 if expired.
    """
    # 1. Check Redis Cache (Optimization: Skip DB if in Redis and Valid)
    # Ideally we cache full object. For now, check DB for correctness/expiry/password.
    # To be fully performant, we'd cache expiry/password status too.
    # Let's hit DB for correctness as per requirements.

    url_item = crud.get_url_by_slug(db, slug)
    if not url_item:
        raise HTTPException(status_code=404, detail="URL not found")

    if not url_item.is_active:
        raise HTTPException(status_code=410, detail="URL is inactive")

    # Expiry Check
    from datetime import datetime, timezone

    if url_item.expires_at:
        # Ensure db datetime is aware (SQLite stores naive)
        expires_at = url_item.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)

        if expires_at < datetime.now(timezone.utc):
            raise HTTPException(status_code=410, detail="URL has expired")

    # Password Check
    if url_item.password_hash:
        if not password:
            # In a real app, return an HTML form or 401
            raise HTTPException(
                status_code=401, detail="Password required. Use ?password=..."
            )
        if not utils.verify_password(password, url_item.password_hash):
            raise HTTPException(status_code=403, detail="Invalid password")

    # Record Click (Sync for now, or BackgroundTask)
    # Using BackgroundTasks would be better but requires converting to async def
    # or accepting blocking. Since we are in `def`, we can just call it.
    client_ip = request.client.host if request.client else "127.0.0.1"
    crud.record_click(
        db, redis_client, url_item, client_ip, request.headers.get("user-agent")
    )

    return RedirectResponse(url=str(url_item.target_url), status_code=307)


@app.get("/{slug}/qr")
def get_qr_code(slug: str, db: Session = Depends(get_db)) -> StreamingResponse:
    """
    Generate a QR code for the short URL.
    """
    url_item = crud.get_url_by_slug(db, slug)
    if not url_item:
        raise HTTPException(status_code=404, detail="URL not found")

    full_url = f"{settings.api_domain}/{slug}"
    qr_buf = utils.generate_qr_code(full_url)

    return StreamingResponse(qr_buf, media_type="image/png")


@app.get("/stats/{slug}", response_model=schemas.StatsResponse)
def get_stats(slug: str, db: Session = Depends(get_db)) -> schemas.StatsResponse:
    """
    Retrieve usage statistics for a short URL.
    """
    try:
        return crud.get_url_stats(db, slug)
    except ValueError:
        raise HTTPException(status_code=404, detail="URL not found")
