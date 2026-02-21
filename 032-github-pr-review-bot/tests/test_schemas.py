from src.schemas import PullRequestEvent, PullRequestReviewEvent


def test_parse_pr_event(sample_pr_payload):
    event = PullRequestEvent(**sample_pr_payload)
    assert event.action == "opened"
    assert event.pull_request.number == 1
    assert event.pull_request.user.login == "octocat"
    assert event.repository.name == "repo"


def test_parse_review_event(sample_review_payload):
    event = PullRequestReviewEvent(**sample_review_payload)
    assert event.action == "submitted"
    assert event.review.state == "approved"
    assert event.review.user.login == "reviewer"
    assert event.pull_request.number == 1
