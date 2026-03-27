from src.matcher import create_matches, calculate_score

def test_calculate_score():
    u1 = {'id': 1, 'skills': ['A', 'B']}
    u2 = {'id': 2, 'skills': ['B', 'C']}
    u3 = {'id': 3, 'skills': ['D']}

    # 1 shared skill
    history = []
    score12 = calculate_score(u1, u2, history)
    assert score12 == 1.0

    # 0 shared skills
    score13 = calculate_score(u1, u3, history)
    assert score13 == 0.0

    # Recent history
    history = [{'partner_id': 2, 'date': '2023-01-01'}]
    score12_recent = calculate_score(u1, u2, history)
    assert score12_recent < 0

def test_create_matches_simple():
    u1 = {'id': 1, 'skills': ['A']}
    u2 = {'id': 2, 'skills': ['A']}
    users = [u1, u2]
    history = {1: [], 2: []}

    matches = create_matches(users, history)
    assert len(matches) == 1
    pair = matches[0]
    ids = {pair[0]['id'], pair[1]['id']}
    assert ids == {1, 2}

def test_create_matches_avoid_recent():
    # 1 recently paired with 2.
    # Make 1 compatible with 3, and 2 compatible with 4 via skills.
    # Also 3 and 4 are compatible via 'Common'.
    # If history penalty works, 1 should NOT pair with 2 even if they shared a skill.

    u1 = {'id': 1, 'skills': ['A', 'Common']}
    u2 = {'id': 2, 'skills': ['B', 'Common']}
    u3 = {'id': 3, 'skills': ['A', 'Common']}
    u4 = {'id': 4, 'skills': ['B', 'Common']}

    # Without history, 1 and 2 share 'Common' (+1).
    # With history, 1 and 2 is -99.

    history = {
        1: [{'partner_id': 2, 'date': '...'}],
        2: [{'partner_id': 1, 'date': '...'}],
        3: [],
        4: []
    }

    users = [u1, u2, u3, u4]
    matches = create_matches(users, history)

    # We expect 2 pairs.
    assert len(matches) == 2

    # Check that 1 is NOT paired with 2
    for p in matches:
        ids = {p[0]['id'], p[1]['id']}
        assert ids != {1, 2}

def test_create_matches_odd_number():
    u1 = {'id': 1, 'skills': []}
    u2 = {'id': 2, 'skills': []}
    u3 = {'id': 3, 'skills': []}

    users = [u1, u2, u3]
    history = {1: [], 2: [], 3: []}
    matches = create_matches(users, history)

    # Only 1 pair possible
    assert len(matches) == 1
