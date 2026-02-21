from collections import Counter
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple


class PatternAnalyzer:
    def suggest_scene(
        self,
        current_time: datetime,
        recent_history: List[Dict[str, Any]],
        recent_trigger_event: Optional[Dict[str, Any]] = None,
    ) -> Optional[Tuple[str, float]]:
        """
        Analyzes history to suggest a scene.
        Returns (scene_entity_id, confidence_score) or None.
        """
        if not recent_history:
            return None

        suggestions: Counter[str] = Counter()
        total_weight = 0

        # Filter for scene activations
        scene_activations = [
            e for e in recent_history if e["event_type"] == "scene_activation"
        ]

        # 1. Time-based analysis
        # Look for scene activations within +/- 1 hour of current_time
        target_minutes = current_time.hour * 60 + current_time.minute

        for event in scene_activations:
            try:
                event_time = datetime.fromisoformat(event["timestamp"])
            except ValueError:
                continue

            event_minutes = event_time.hour * 60 + event_time.minute

            diff = abs(target_minutes - event_minutes)
            if diff > 12 * 60:  # Wrap around midnight
                diff = 24 * 60 - diff

            if diff <= 60:  # Within 60 minutes
                suggestions[event["entity_id"]] += 1
                total_weight += 1

        # 2. Trigger-based analysis
        # If a trigger happened recently (e.g. someone arrived),
        # look for scenes that typically follow this event in history.
        if recent_trigger_event:
            trigger_id = recent_trigger_event["entity_id"]
            trigger_state = recent_trigger_event["state"]

            # Iterate through history to find occurrences of this trigger
            for i, event in enumerate(recent_history):
                if (
                    event["entity_id"] == trigger_id
                    and event["state"] == trigger_state
                    and event["event_type"]
                    == recent_trigger_event.get("event_type", "presence_change")
                ):
                    # Look ahead for a scene activation within 5 minutes
                    try:
                        t1 = datetime.fromisoformat(event["timestamp"])
                    except ValueError:
                        continue

                    for j in range(i + 1, len(recent_history)):
                        next_event = recent_history[j]
                        try:
                            t2 = datetime.fromisoformat(next_event["timestamp"])
                        except ValueError:
                            continue

                        if (t2 - t1).total_seconds() > 300:  # 5 minutes window
                            break

                        if next_event["event_type"] == "scene_activation":
                            # Give higher weight to causal links
                            weight = 3
                            suggestions[next_event["entity_id"]] += weight
                            total_weight += weight

        if not suggestions:
            return None

        best_scene, count = suggestions.most_common(1)[0]
        confidence = count / total_weight if total_weight > 0 else 0.0

        return (best_scene, confidence)
