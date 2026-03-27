from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./shortener.db"
    redis_url: str = "redis://localhost:6379/0"
    api_domain: str = "http://localhost:8000"
    secret_key: str = "secret-key-1234567890"

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
