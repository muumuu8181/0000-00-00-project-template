import os

from dotenv import load_dotenv

load_dotenv()


class Config:
    DISCORD_TOKEN = os.getenv("DISCORD_TOKEN", "")
    STANDUP_CHANNEL_ID = int(os.getenv("STANDUP_CHANNEL_ID", "0"))
    DATABASE_FILE = os.getenv("DATABASE_FILE", "standup_bot.db")
    STANDUP_TIME_HOUR = int(os.getenv("STANDUP_TIME_HOUR", "9"))
    STANDUP_TIME_MINUTE = int(os.getenv("STANDUP_TIME_MINUTE", "0"))
    REPORT_TIME_HOUR = int(os.getenv("REPORT_TIME_HOUR", "10"))
    REPORT_TIME_MINUTE = int(os.getenv("REPORT_TIME_MINUTE", "0"))
