from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, HttpUrl


class URLBase(BaseModel):
    target_url: HttpUrl


class URLCreate(URLBase):
    custom_slug: Optional[str] = Field(None, min_length=3, max_length=20)
    expires_in_days: Optional[int] = Field(None, gt=0)
    password: Optional[str] = Field(None, min_length=4)


class URLResponse(URLBase):
    slug: str
    is_active: bool
    clicks: int
    created_at: datetime
    expires_at: Optional[datetime] = None
    short_url: str


class ClickStats(BaseModel):
    date: str
    count: int


class CountryStats(BaseModel):
    country: str
    count: int


class StatsResponse(BaseModel):
    slug: str
    total_clicks: int
    daily_clicks: List[ClickStats]
    top_countries: List[CountryStats]
