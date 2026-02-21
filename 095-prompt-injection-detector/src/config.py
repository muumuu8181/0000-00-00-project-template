from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./detection_logs.db"
    sensitivity_level: str = "medium"

    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
