from datetime import datetime
from typing import Any

import appdaemon.plugins.hass.hassapi as hass

from src.analyzer import PatternAnalyzer
from src.database import DatabaseManager


class PresenceSceneManager(hass.Hass):
    def initialize(self) -> None:
        self.db_path = self.args.get("db_path", "history.db")
        self.db = DatabaseManager(self.db_path)
        self.db.init_db()

        self.analyzer = PatternAnalyzer()

        # Listen for presence changes
        presence_entities = self.args.get("presence_entities", [])
        for entity in presence_entities:
            self.listen_state(self.on_presence_change, entity)  # type: ignore

        # Listen for scene activations
        # We listen for the service call 'scene.turn_on'
        self.listen_event(  # type: ignore
            self.on_scene_activate, "call_service", domain="scene", service="turn_on"
        )

        self.log("PresenceSceneManager Initialized")

    def on_presence_change(
        self, entity: str, attribute: str, old: str, new: str, kwargs: dict[str, Any]
    ) -> None:
        if old == new:
            return

        self.log(f"Presence change: {entity} {old} -> {new}")
        try:
            self.db.log_event(entity, new, "presence_change")

            # Check for suggestions
            self.evaluate_automation(trigger_entity=entity, trigger_state=new)
        except Exception as e:
            self.error(f"Error handling presence change: {e}")

    def on_scene_activate(
        self, event_name: str, data: dict[str, Any], kwargs: dict[str, Any]
    ) -> None:
        # data contains { "domain": "scene", "service": "turn_on",
        # "service_data": { "entity_id": "scene.movie" } }
        service_data = data.get("service_data", {})
        entity_id = service_data.get("entity_id")

        if isinstance(entity_id, list):
            # HA sometimes sends a list
            for eid in entity_id:
                self._handle_scene_activation(eid)
        elif entity_id:
            self._handle_scene_activation(entity_id)

    def _handle_scene_activation(self, entity_id: str) -> None:
        self.log(f"Scene activated: {entity_id}")
        try:
            self.db.log_event(entity_id, "on", "scene_activation")
        except Exception as e:
            self.error(f"Error logging scene activation: {e}")

    def evaluate_automation(
        self, trigger_entity: str | None = None, trigger_state: str | None = None
    ) -> None:
        try:
            history = self.db.get_recent_events(days=14)
            current_time = datetime.now()

            trigger_event = None
            if trigger_entity:
                trigger_event = {
                    "entity_id": trigger_entity,
                    "state": trigger_state,
                    "event_type": "presence_change",  # Assumption
                }

            suggestion = self.analyzer.suggest_scene(
                current_time, history, trigger_event
            )

            if suggestion:
                scene_id, confidence = suggestion
                self.log(
                    f"Suggestion: Activate {scene_id} (Confidence: {confidence:.2f})"
                )

                # In a real app, we might fire an event or notify the user
                # self.fire_event(
                #     "presence_scene_suggestion",
                #     entity_id=scene_id,
                #     confidence=confidence
                # )
        except Exception as e:
            self.error(f"Error evaluating automation: {e}")
