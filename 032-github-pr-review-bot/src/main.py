import asyncio
import logging
import json
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Header, HTTPException, BackgroundTasks
import discord

from src.config import config
from src.schemas import PullRequestEvent, PullRequestReviewEvent
from src.services.discord_service import DiscordService
from src.services.github_service import GithubService

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Services
intents = discord.Intents.default()
# We don't need message_content for sending, but good to have default
discord_client = discord.Client(intents=intents)
discord_service = DiscordService(discord_client)
github_service = GithubService(discord_service)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Run Discord bot in background
    if config.DISCORD_TOKEN:
        asyncio.create_task(discord_client.start(config.DISCORD_TOKEN))
        logger.info("Discord bot started")
    else:
        logger.warning("No DISCORD_TOKEN provided. Bot will not start.")

    yield

    # Shutdown
    if not discord_client.is_closed():
        await discord_client.close()
        logger.info("Discord bot closed")


app = FastAPI(title="GitHub PR Review Bot", lifespan=lifespan)


@app.get("/")
async def health_check():
    return {"status": "ok", "discord_ready": discord_client.is_ready()}


@app.post("/webhook")
async def webhook_handler(
    request: Request,
    background_tasks: BackgroundTasks,
    x_github_event: str = Header(..., alias="X-GitHub-Event"),
    x_hub_signature_256: str = Header(None, alias="X-Hub-Signature-256"),
):
    # Read raw body for signature verification
    payload_bytes = await request.body()

    # Verify Signature
    if config.GITHUB_WEBHOOK_SECRET:
        if not x_hub_signature_256:
            raise HTTPException(status_code=401, detail="Missing signature")

        if not github_service.verify_signature(x_hub_signature_256, payload_bytes):
            raise HTTPException(status_code=401, detail="Invalid signature")

    # Parse Payload
    try:
        payload = json.loads(payload_bytes)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    # Handle Events
    if x_github_event == "pull_request":
        try:
            pr_event = PullRequestEvent(**payload)
            # Process in background to return 200 OK quickly to GitHub
            background_tasks.add_task(
                github_service.handle_pull_request_event, pr_event
            )
        except Exception as e:
            logger.error(f"Error parsing pull_request event: {e}")
            # We don't fail the webhook request if parsing fails, but log it
            # Or we can raise 422
            raise HTTPException(status_code=422, detail=str(e))

    elif x_github_event == "pull_request_review":
        try:
            review_event = PullRequestReviewEvent(**payload)
            background_tasks.add_task(
                github_service.handle_pull_request_review_event, review_event
            )
        except Exception as e:
            logger.error(f"Error parsing pull_request_review event: {e}")
            raise HTTPException(status_code=422, detail=str(e))

    elif x_github_event == "ping":
        logger.info("Received ping event from GitHub")
        return {"msg": "pong"}

    else:
        logger.info(f"Ignored event: {x_github_event}")

    return {"status": "accepted"}
