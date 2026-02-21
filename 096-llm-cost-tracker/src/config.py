from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROXY_HOST: str = "0.0.0.0"
    PROXY_PORT: int = 8000
    DATABASE_URL: str = "sqlite+aiosqlite:///./costs.db"

    OPENAI_API_KEY: str = "sk-placeholder"
    ANTHROPIC_API_KEY: str = "sk-ant-placeholder"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
