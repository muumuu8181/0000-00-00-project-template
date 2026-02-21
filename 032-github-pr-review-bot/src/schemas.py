from typing import Optional, List
from pydantic import BaseModel


class User(BaseModel):
    login: str
    avatar_url: str
    html_url: str


class Repository(BaseModel):
    full_name: str
    html_url: str
    name: str


class PullRequest(BaseModel):
    id: int
    number: int
    title: str
    html_url: str
    user: User
    body: Optional[str] = None
    state: str
    draft: bool = False
    merged: bool = False
    requested_reviewers: List[User] = []
    assignees: List[User] = []


class Review(BaseModel):
    id: int
    user: User
    body: Optional[str] = None
    state: str  # approved, changes_requested, commented, dismissed
    html_url: str


class GitHubWebhookBase(BaseModel):
    action: str
    repository: Repository
    sender: User
    organization: Optional[BaseModel] = None
    installation: Optional[BaseModel] = None


class PullRequestEvent(GitHubWebhookBase):
    """
    Payload for 'pull_request' events.
    actions: opened, closed, reopened, review_requested, review_request_removed, etc.
    """

    pull_request: PullRequest
    # changes: Optional[dict] = None # For title/body updates if needed


class PullRequestReviewEvent(GitHubWebhookBase):
    """
    Payload for 'pull_request_review' events.
    actions: submitted, edited, dismissed
    """

    pull_request: PullRequest
    review: Review
