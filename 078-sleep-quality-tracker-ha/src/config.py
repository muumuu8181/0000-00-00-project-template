import os
from typing import Any, Dict, cast

from dotenv import load_dotenv
from voluptuous import All, Length, Optional, Required, Schema, Url

# Load environment variables
load_dotenv()

# Schema definition
CONFIG_SCHEMA = Schema(
    {
        Required("HA_URL"): Url(msg="HA_URL must be a valid URL"),
        Required("HA_TOKEN"): All(
            str, Length(min=10), msg="HA_TOKEN must be a non-empty string"
        ),
        Optional("SLEEP_PROVIDER_TOKEN"): str,
    }
)


def load_config() -> Dict[str, Any]:
    config_data = {
        "HA_URL": os.getenv("HA_URL"),
        "HA_TOKEN": os.getenv("HA_TOKEN"),
        "SLEEP_PROVIDER_TOKEN": os.getenv("SLEEP_PROVIDER_TOKEN"),
    }

    # Remove None values to allow schema to validate
    filtered_config = {k: v for k, v in config_data.items() if v is not None}

    return cast(Dict[str, Any], CONFIG_SCHEMA(filtered_config))
