from dataclasses import dataclass
from pathlib import Path
from typing import Any, List, Optional

import yaml


@dataclass
class Rule:
    column: str
    action: str
    value: Optional[Any] = None

    def __post_init__(self) -> None:
        valid_actions = {
            "mask_email",
            "hash",
            "fake_phone",
            "fake_name",
            "drop",
            "replace",
        }
        if self.action not in valid_actions:
            raise ValueError(
                f"Invalid action: {self.action}. Must be one of {valid_actions}"
            )
        if self.action == "replace" and self.value is None:
            raise ValueError("Action 'replace' requires a 'value' field.")


@dataclass
class AnonymizerConfig:
    rules: List[Rule]
    seed: int = 42

    @classmethod
    def load(cls, path: Path) -> "AnonymizerConfig":
        if not path.exists():
            raise FileNotFoundError(f"Config file not found: {path}")

        with open(path, "r") as f:
            try:
                data = yaml.safe_load(f)
            except yaml.YAMLError as e:
                raise ValueError(f"Invalid YAML file: {e}")

        if not isinstance(data, dict):
            raise ValueError("Config must be a dictionary.")

        seed = data.get("seed", 42)
        rules_data = data.get("rules", [])

        if not isinstance(rules_data, list):
            raise ValueError("'rules' must be a list.")

        rules = []
        for r in rules_data:
            if not isinstance(r, dict):
                raise ValueError("Each rule must be a dictionary.")
            if "column" not in r:
                raise ValueError("Rule missing 'column' field.")
            if "action" not in r:
                raise ValueError("Rule missing 'action' field.")

            rules.append(
                Rule(column=r["column"], action=r["action"], value=r.get("value"))
            )

        return cls(rules=rules, seed=seed)
