from src.ha_client import HomeAssistantClient
from src.models import ExecutionResult, Intent


def handle_laundry_reminder(
    intent: Intent, ha_client: HomeAssistantClient
) -> ExecutionResult:
    # Check if laundry is running
    state = ha_client.get_state("sensor.washing_machine_status")

    if not state:
        return ExecutionResult(
            success=False,
            message="Could not check laundry status. Is HA connected?",
        )

    if state.get("state") == "running":
        # Call a script to notify when done
        success = ha_client.post_service("script", "notify_when_laundry_done", {})
        if success:
            return ExecutionResult(
                success=True,
                message="I'll remind you when the laundry is finished.",
                data={"reminder_set": True},
            )
        else:
             return ExecutionResult(
                success=False,
                message="Failed to set reminder script.",
            )

    return ExecutionResult(
        success=False,
        message=f"Laundry is currently {state.get('state')}, not running.",
    )
