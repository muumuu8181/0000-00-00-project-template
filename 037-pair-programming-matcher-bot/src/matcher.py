import random
from typing import List, Dict, Tuple


def calculate_score(user1: Dict, user2: Dict, history: List[Dict]) -> float:
    """
    Calculate compatibility score between two users.
    Higher score means better match.
    """
    score = 0.0

    # 1. Skill overlap (simple version: +1 for each shared skill)
    skills1 = set(user1.get("skills", []))
    skills2 = set(user2.get("skills", []))
    shared_skills = skills1.intersection(skills2)
    score += len(shared_skills) * 1.0

    # 2. History check (penalize if paired recently)
    # history is a list of {partner_id, date} for user1 (or global history if structure differs)
    # Here we assume we pass a list of recent partners for user1
    if user2["id"] in [h["partner_id"] for h in history]:
        score -= 100.0  # Strong penalty for recent partners

    return score


def create_matches(
    users: List[Dict], user_histories: Dict[int, List[Dict]]
) -> List[Tuple[Dict, Dict]]:
    """
    Generate pairs from a list of users.
    users: List of dicts with 'id', 'skills', etc.
    user_histories: Dict mapping user_id to list of past partners.
    """
    if len(users) < 2:
        return []

    # Shuffle users to avoid deterministic bias if scores are equal
    pool = users[:]
    random.shuffle(pool)

    matches = []

    while len(pool) >= 2:
        user1 = pool.pop(0)
        best_match = None
        best_score = -float("inf")
        best_index = -1

        # Find best partner for user1
        for i, candidate in enumerate(pool):
            history = user_histories.get(user1["id"], [])
            score = calculate_score(user1, candidate, history)

            if score > best_score:
                best_score = score
                best_match = candidate
                best_index = i

        if best_match:
            matches.append((user1, best_match))
            pool.pop(best_index)
        else:
            # Should technically not happen if pool has candidates,
            # unless we have strict constraints. Here we just take the first one if all bad?
            # Or just take the one with the "least bad" score which the loop does.
            pass

    # Handle odd number of users?
    # For now, the last person is left out (returned in a separate list? or just ignored?)
    # The requirement says "Match developers", usually odd one out is skipped or triple.
    # We will just return the pairs. The caller can handle the remaining user.

    return matches
