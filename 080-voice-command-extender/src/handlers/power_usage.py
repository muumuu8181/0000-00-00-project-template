from src.ha_client import HomeAssistantClient
from src.models import ExecutionResult, Intent


def handle_power_usage(
    intent: Intent, ha_client: HomeAssistantClient
) -> ExecutionResult:
    timeframe = intent.slots.get("timeframe", "today")

    # Check a sensor "sensor.top_power_consumer_today"
    entity_id = f"sensor.top_power_consumer_{timeframe.replace(' ', '_')}"
    state = ha_client.get_state(entity_id)

    if state:
        device = state.get("state", "Unknown")
        usage = state.get("attributes", {}).get("usage", "unknown usage")
        return ExecutionResult(
            success=True,
            message=(
                f"The device that used the most power {timeframe} was the {device}."
            ),
            data={"device": device, "usage": usage},
        )

    # Fallback if no sensor exists or HA not connected
    return ExecutionResult(
        success=False,
        message=(
            f"Could not retrieve power usage data for {timeframe}. "
            f"Check HA connection or sensor {entity_id}."
        ),
    )
