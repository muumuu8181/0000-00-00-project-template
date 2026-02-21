from github import Github
import logging

from src.config import config
from src.schemas import PullRequestEvent, PullRequestReviewEvent
from src.services.discord_service import DiscordService

logger = logging.getLogger(__name__)


class GithubService:
    def __init__(self, discord_service: DiscordService):
        self.github = Github(config.GITHUB_TOKEN) if config.GITHUB_TOKEN else None
        self.discord_service = discord_service

    async def handle_pull_request_event(self, event: PullRequestEvent):
        """Processes pull_request events."""
        action = event.action
        if action in ["opened", "reopened", "closed", "review_requested"]:
            logger.info(
                f"Processing PR event: {action} for PR #{event.pull_request.number}"
            )
            embed = self.discord_service.create_pr_embed(event)

            content = ""
            if action == "review_requested":
                # Ping requested reviewers
                reviewers = [r.login for r in event.pull_request.requested_reviewers]
                if reviewers:
                    content = (
                        f"Review requested: {', '.join(['@' + r for r in reviewers])}"
                    )

            await self.discord_service.send_message(content=content, embed=embed)

    async def handle_pull_request_review_event(self, event: PullRequestReviewEvent):
        """Processes pull_request_review events."""
        action = event.action
        if action == "submitted":
            logger.info(
                f"Processing Review event: {action} for PR #{event.pull_request.number}"
            )
            embed = self.discord_service.create_review_embed(event)
            await self.discord_service.send_message(embed=embed)

    def verify_signature(self, signature: str, payload: bytes) -> bool:
        # Implementation of HMAC signature verification would go here
        # For this task, we rely on FastAPI dependency injection or middleware if needed
        # But commonly we check X-Hub-Signature-256
        import hmac
        import hashlib

        if not config.GITHUB_WEBHOOK_SECRET:
            return True  # Skip if no secret configured (dev mode)

        if not signature:
            return False

        sha_name, signature = signature.split("=")
        if sha_name != "sha256":
            return False

        mac = hmac.new(
            config.GITHUB_WEBHOOK_SECRET.encode(), msg=payload, digestmod=hashlib.sha256
        )
        return hmac.compare_digest(mac.hexdigest(), signature)
