from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import yaml


@dataclass
class Config:
    rules: dict[str, Any] = field(default_factory=dict)
    ignore: list[str] = field(default_factory=list)

    @classmethod
    def load(cls, config_path: Path | None = None) -> Config:
        """Loads configuration from a YAML file or returns defaults."""
        if config_path is None:
            # Look for default config files
            for default_file in [".markdown-lint.yaml", ".markdown-lint.yml"]:
                p = Path(default_file)
                if p.exists():
                    config_path = p
                    break

        if config_path and config_path.exists():
            try:
                with open(config_path, "r", encoding="utf-8") as f:
                    data = yaml.safe_load(f)
                    if not isinstance(data, dict):
                        # Empty file or invalid structure, return empty config
                        return cls()
                    return cls(
                        rules=data.get("rules", {}),
                        ignore=data.get("ignore", []),
                    )
            except yaml.YAMLError as e:
                # Log error or print to stderr, for now we just return default with warning implied
                print(f"Warning: Error parsing config file {config_path}: {e}")
                return cls()

        return cls()
