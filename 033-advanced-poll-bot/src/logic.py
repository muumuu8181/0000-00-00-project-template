import csv
import io
from collections import Counter
from typing import Any, Dict, List


class VotingSystem:
    @staticmethod
    def calculate_results(
        poll_data: Dict[str, Any], votes: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        poll_type = poll_data["poll_type"]
        options = poll_data["options"]

        if not votes:
            return {
                "winner": None,
                "counts": {opt: 0 for opt in options},
                "total_votes": 0,
                "rounds": [],
            }

        if poll_type in ["standard", "yesno"]:
            return VotingSystem._calculate_standard(options, votes)
        elif poll_type == "ranked":
            return VotingSystem._calculate_ranked(options, votes)
        else:
            raise ValueError(f"Unknown poll type: {poll_type}")

    @staticmethod
    def _calculate_standard(
        options: List[str], votes: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        counts: Counter[int] = Counter()
        # Initialize all options to 0
        for i in range(len(options)):
            counts[i] = 0

        for vote in votes:
            choices = vote["choices"]
            if choices:
                # Standard voting usually implies single choice,
                # but we support multiple selection approval style if needed.
                # The data model stores choices as a list.
                for choice_idx in choices:
                    if 0 <= choice_idx < len(options):
                        counts[choice_idx] += 1

        # Map indices to option text
        text_counts = {options[i]: counts[i] for i in range(len(options))}

        # Determine winner(s)
        max_votes = max(counts.values()) if counts else 0
        winners = [
            options[i]
            for i, count in counts.items()
            if count == max_votes and count > 0
        ]

        return {
            "winner": winners if winners else None,
            "counts": text_counts,
            "total_votes": len(votes),
            "rounds": [],  # Standard voting has only one round implicitly
        }

    @staticmethod
    def _calculate_ranked(
        options: List[str], votes: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        # Process votes into list of lists of indices
        # Filter invalid choices
        processed_votes = []
        for v in votes:
            user_choices = [
                c for c in v["choices"] if isinstance(c, int) and 0 <= c < len(options)
            ]
            if user_choices:
                processed_votes.append(user_choices)

        if not processed_votes:
            return {
                "winner": None,
                "counts": {opt: 0 for opt in options},
                "total_votes": 0,
                "rounds": [],
            }

        rounds_log = []
        candidates = set(range(len(options)))

        while True:
            # Count first preferences
            counts: Counter[int] = Counter()
            for vote_list in processed_votes:
                # Find first choice that is still a candidate
                for choice in vote_list:
                    if choice in candidates:
                        counts[choice] += 1
                        break

            total_active_votes = sum(counts.values())
            current_round_counts = {options[i]: counts[i] for i in candidates}

            # Log this round
            rounds_log.append(
                {
                    "counts": current_round_counts.copy(),
                    "remaining": [options[i] for i in candidates],
                }
            )

            if total_active_votes == 0:
                return {
                    "winner": None,
                    "counts": current_round_counts,
                    "total_votes": len(votes),
                    "rounds": rounds_log,
                }

            # Check for winner (> 50%)
            sorted_candidates = counts.most_common()
            leader, leader_votes = sorted_candidates[0]

            if leader_votes > total_active_votes / 2:
                return {
                    "winner": [options[leader]],
                    "counts": current_round_counts,
                    "total_votes": len(votes),
                    "rounds": rounds_log,
                }

            # Elimination
            # Find min votes
            min_votes = min(counts[c] for c in candidates)
            # Find all candidates with min_votes
            to_eliminate = [c for c in candidates if counts[c] == min_votes]

            # If all remaining candidates have same votes, it's a tie
            if len(to_eliminate) == len(candidates):
                return {
                    "winner": [options[c] for c in candidates],  # Tie
                    "counts": current_round_counts,
                    "total_votes": len(votes),
                    "rounds": rounds_log,
                }

            # Eliminate
            # Simple tie-breaking: eliminate all tied for last place (common variant)
            # Or strict IRV: eliminate one at random/by specific rule.
            # Given we want deterministic behavior if possible, or simple,
            # let's eliminate all tied for last.
            for c in to_eliminate:
                candidates.remove(c)

            if not candidates:
                # Should not happen given the tie check above
                break

        return {
            "winner": None,
            "counts": {},
            "total_votes": len(votes),
            "rounds": rounds_log,
        }

    @staticmethod
    def export_csv(poll_data: Dict[str, Any], votes: List[Dict[str, Any]]) -> str:
        output = io.StringIO()
        writer = csv.writer(output)

        options = poll_data["options"]

        # Header
        writer.writerow(["User ID", "Choices", "Choices (Text)"])

        for vote in votes:
            if not poll_data.get("is_anonymous"):
                user_id = vote["user_id"]
            else:
                user_id = "ANONYMOUS"
            choices_indices = vote["choices"]
            choices_text = [
                options[i] for i in choices_indices if 0 <= i < len(options)
            ]

            writer.writerow(
                [user_id, ",".join(map(str, choices_indices)), ";".join(choices_text)]
            )

        return output.getvalue()
