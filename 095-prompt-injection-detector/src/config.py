from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_ENV: str = "development"
    DEBUG: bool = False

    DEFAULT_SENSITIVITY: str = "medium"

    # Semantic thresholds for different sensitivity levels
    # Lower value means more sensitive (easier to trigger)
    SEMANTIC_THRESHOLD_LOW: float = 0.85
    SEMANTIC_THRESHOLD_MEDIUM: float = 0.75
    SEMANTIC_THRESHOLD_HIGH: float = 0.65

    MODEL_NAME: str = "all-MiniLM-L6-v2"
    DATABASE_URL: str = "sqlite:///./detection_logs.db"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


@lru_cache
def get_settings() -> Settings:
    return Settings()
