import logging
from enum import Enum, auto
from typing import Dict, Optional, Tuple

from src.db import save_standup

logger = logging.getLogger(__name__)


class StandupState(Enum):
    IDLE = auto()
    WAITING_YESTERDAY = auto()
    WAITING_TODAY = auto()
    WAITING_BLOCKERS = auto()


class UserSession:
    def __init__(self, user_id: int) -> None:
        self.user_id = user_id
        self.state = StandupState.IDLE
        self.answers: Dict[str, str] = {}

    def start(self) -> None:
        self.state = StandupState.WAITING_YESTERDAY
        self.answers = {}

    def add_answer(self, key: str, value: str) -> None:
        self.answers[key] = value


class SessionManager:
    def __init__(self) -> None:
        self.sessions: Dict[int, UserSession] = {}

    def get_session(self, user_id: int) -> UserSession:
        if user_id not in self.sessions:
            self.sessions[user_id] = UserSession(user_id)
        return self.sessions[user_id]

    async def handle_message(
        self, user_id: int, content: str
    ) -> Tuple[Optional[str], bool]:
        """
        Process a message from a user.
        Returns (response_text, is_session_complete).
        response_text is None if the user is not in a session.
        """
        session = self.get_session(user_id)

        if session.state == StandupState.IDLE:
            return None, False

        if session.state == StandupState.WAITING_YESTERDAY:
            session.add_answer("yesterday", content)
            session.state = StandupState.WAITING_TODAY
            return "What will you do today?", False

        elif session.state == StandupState.WAITING_TODAY:
            session.add_answer("today", content)
            session.state = StandupState.WAITING_BLOCKERS
            return "Any blockers?", False

        elif session.state == StandupState.WAITING_BLOCKERS:
            session.add_answer("blockers", content)

            # Save to DB
            try:
                await save_standup(
                    user_id,
                    session.answers.get("yesterday", ""),
                    session.answers.get("today", ""),
                    session.answers.get("blockers", ""),
                )
                session.state = StandupState.IDLE
                return "Thanks! Your standup has been recorded.", True
            except Exception as e:
                logger.error(f"Error saving standup for {user_id}: {e}")
                session.state = StandupState.IDLE
                return (
                    "An error occurred while saving your standup. "
                    "Please try again later.",
                    True,
                )

        return None, False

    def start_session(self, user_id: int) -> str:
        """Starts a new standup session for a user."""
        session = self.get_session(user_id)
        session.start()
        return "Good morning! What did you do yesterday?"
