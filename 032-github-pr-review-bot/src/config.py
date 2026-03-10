import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    DISCORD_TOKEN: str = os.getenv("DISCORD_TOKEN", "")
    DISCORD_CHANNEL_ID: int = int(os.getenv("DISCORD_CHANNEL_ID", "0"))
    GITHUB_WEBHOOK_SECRET: str = os.getenv("GITHUB_WEBHOOK_SECRET", "")
    GITHUB_TOKEN: str | None = os.getenv("GITHUB_TOKEN")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")

    @classmethod
    def validate(cls) -> None:
        missing = []
        if not cls.DISCORD_TOKEN:
            missing.append("DISCORD_TOKEN")
        if not cls.DISCORD_CHANNEL_ID:
            missing.append("DISCORD_CHANNEL_ID")

        # In dev, we might relax webhook secret, but strict in prod
        if not cls.GITHUB_WEBHOOK_SECRET and cls.ENVIRONMENT == "production":
            missing.append("GITHUB_WEBHOOK_SECRET")

        if missing:
            raise ValueError(
                f"Missing required environment variables: {', '.join(missing)}"
            )


config = Config()
