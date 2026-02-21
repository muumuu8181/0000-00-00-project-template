from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    HA_BASE_URL: str = "http://localhost:8123/api"
    HA_ACCESS_TOKEN: str = "token"
    LATITUDE: float = 35.6895
    LONGITUDE: float = 139.6917
    MOISTURE_THRESHOLD: float = 30.0
    WATER_DURATION: int = 10
    DATABASE_URL: str = "sqlite:///./plants.db"
    SENSOR_ENTITY_ID: str = "sensor.plant_soil_moisture"
    PUMP_ENTITY_ID: str = "switch.plant_water_pump"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
