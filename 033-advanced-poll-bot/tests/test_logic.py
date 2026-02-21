import csv
import io

from src.logic import VotingSystem


def test_standard_voting():
    options = ["A", "B", "C"]
    votes = [
        {"choices": [0], "user_id": 1},
        {"choices": [0], "user_id": 2},
        {"choices": [1], "user_id": 3},
    ]
    poll_data = {"options": options, "poll_type": "standard"}

    result = VotingSystem.calculate_results(poll_data, votes)
    assert result["winner"] == ["A"]
    assert result["counts"]["A"] == 2
    assert result["counts"]["B"] == 1
    assert result["counts"]["C"] == 0


def test_standard_voting_tie():
    options = ["A", "B"]
    votes = [
        {"choices": [0], "user_id": 1},
        {"choices": [1], "user_id": 2},
    ]
    poll_data = {"options": options, "poll_type": "standard"}

    result = VotingSystem.calculate_results(poll_data, votes)
    # Depending on implementation, might return list of winners
    # My implementation returns list.
    assert "A" in result["winner"]
    assert "B" in result["winner"]
    assert len(result["winner"]) == 2


def test_ranked_voting_simple_majority():
    options = ["A", "B", "C"]
    # A has majority > 50%
    votes = [
        {"choices": [0], "user_id": 1},
        {"choices": [0], "user_id": 2},
        {"choices": [0], "user_id": 3},
        {"choices": [1], "user_id": 4},
        {"choices": [2], "user_id": 5},
    ]
    # Total 5. A has 3. 3/5 = 0.6 > 0.5.

    poll_data = {"options": options, "poll_type": "ranked"}
    result = VotingSystem.calculate_results(poll_data, votes)

    assert result["winner"] == ["A"]


def test_ranked_voting_elimination():
    options = ["A", "B", "C"]
    # Round 1: A=2, B=2, C=1. Total 5. No majority.
    # Eliminate C.
    # C's voter prefers B.
    # Round 2: A=2, B=3. B wins.

    votes = [
        {"choices": [0], "user_id": 1},  # A
        {"choices": [0], "user_id": 2},  # A
        {"choices": [1], "user_id": 3},  # B
        {"choices": [1], "user_id": 4},  # B
        {"choices": [2, 1], "user_id": 5},  # C -> B
    ]

    poll_data = {"options": options, "poll_type": "ranked"}
    result = VotingSystem.calculate_results(poll_data, votes)

    assert result["winner"] == ["B"]
    # Check if rounds log exists
    assert len(result["rounds"]) >= 1


def test_ranked_voting_tie_at_end():
    options = ["A", "B"]
    votes = [
        {"choices": [0], "user_id": 1},
        {"choices": [1], "user_id": 2},
    ]

    poll_data = {"options": options, "poll_type": "ranked"}
    result = VotingSystem.calculate_results(poll_data, votes)

    assert len(result["winner"]) == 2
    assert "A" in result["winner"]
    assert "B" in result["winner"]


def test_export_csv():
    options = ["A", "B"]
    votes = [
        {"choices": [0], "user_id": 123},
        {"choices": [1], "user_id": 456},
    ]
    poll_data = {"options": options, "poll_type": "standard", "is_anonymous": False}

    csv_output = VotingSystem.export_csv(poll_data, votes)
    reader = csv.reader(io.StringIO(csv_output))
    rows = list(reader)

    assert rows[0] == ["User ID", "Choices", "Choices (Text)"]
    assert rows[1] == ["123", "0", "A"]
    assert rows[2] == ["456", "1", "B"]


def test_export_csv_anonymous():
    options = ["A", "B"]
    votes = [
        {"choices": [0], "user_id": 123},
    ]
    poll_data = {"options": options, "poll_type": "standard", "is_anonymous": True}

    csv_output = VotingSystem.export_csv(poll_data, votes)
    reader = csv.reader(io.StringIO(csv_output))
    rows = list(reader)

    assert rows[1][0] == "ANONYMOUS"
