from typing import Sequence

def generate_lovelace_yaml(sensors: Sequence[str]) -> str:
    """
    Generates a Home Assistant Lovelace YAML configuration snippet.
    This configuration creates a card tracking the known security sensors.
    """
    if not sensors:
        return "# No sensors detected yet."

    yaml = "type: vertical-stack\ncards:\n"

    # 1. Title Card
    yaml += "  - type: markdown\n"
    yaml += "    content: |\n"
    yaml += "      ## Security Hub Status\n"
    yaml += "      Timeline of recent events.\n"

    # 2. Entities Card
    yaml += "  - type: entities\n"
    yaml += "    title: Active Sensors\n"
    yaml += "    entities:\n"

    for sensor in sensors:
        # Assuming sensor_id matches HA entity_id for simplicity,
        # or just displaying it as text if it's not a real entity in HA.
        # Since this hub is external, we might not have real entities in HA
        # unless we created them via MQTT discovery or similar.
        # But the requirement asks for "Lovelace YAML", so we provide valid YAML.
        yaml += f"      - entity: {sensor}\n"
        yaml += f"        name: {sensor}\n"
        yaml += "        secondary_info: last-updated\n"

    return yaml
