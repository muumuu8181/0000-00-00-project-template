import pytest
from unittest.mock import call


@pytest.mark.asyncio
async def test_water_dry_no_rain(manager):
    """Test watering when soil is dry and no rain is expected."""

    # Setup mocks
    async def mock_get_state(entity_id):
        if entity_id == manager.moisture_entity:
            return {"state": "20"}  # Below 30
        elif entity_id == manager.weather_entity:
            return {
                "state": "sunny",
                "attributes": {
                    "forecast": [{"condition": "sunny", "precipitation_probability": 0}]
                },
            }
        return {}

    manager.ha_client.get_state.side_effect = mock_get_state

    # Run
    await manager.check_and_water()

    # Verify
    # Should have called turn_on and turn_off
    manager.ha_client.call_service.assert_has_calls(
        [
            call("switch", "turn_on", {"entity_id": manager.pump_entity}),
            call("switch", "turn_off", {"entity_id": manager.pump_entity}),
        ]
    )

    # Verify DB logs
    actions = await manager.db.get_recent_actions()
    assert any(a["action"] == "water_on" for a in actions)
    assert any(a["action"] == "water_off" for a in actions)


@pytest.mark.asyncio
async def test_skip_dry_rain(manager):
    """Test skipping when soil is dry but rain is expected."""

    # Setup mocks
    async def mock_get_state(entity_id):
        if entity_id == manager.moisture_entity:
            return {"state": "20"}  # Below 30
        elif entity_id == manager.weather_entity:
            return {
                "state": "rainy",
                "attributes": {
                    "forecast": [
                        {"condition": "rainy", "precipitation_probability": 80}
                    ]
                },
            }
        return {}

    manager.ha_client.get_state.side_effect = mock_get_state

    # Run
    await manager.check_and_water()

    # Verify
    # Should NOT have called turn_on
    assert not manager.ha_client.call_service.called

    # Verify DB logs
    actions = await manager.db.get_recent_actions()
    assert any(a["action"] == "skip_watering" for a in actions)


@pytest.mark.asyncio
async def test_skip_wet(manager):
    """Test skipping when soil is wet."""

    # Setup mocks
    async def mock_get_state(entity_id):
        if entity_id == manager.moisture_entity:
            return {"state": "80"}  # Above 30
        return {}

    manager.ha_client.get_state.side_effect = mock_get_state

    # Run
    await manager.check_and_water()

    # Verify
    assert not manager.ha_client.call_service.called

    # Verify DB logs (sensor reading only)
    readings = await manager.db.get_recent_readings()
    assert len(readings) > 0
    assert readings[0]["moisture"] == 80.0


@pytest.mark.asyncio
async def test_api_error_handling(manager):
    """Test handling of API errors."""
    manager.ha_client.get_state.side_effect = Exception("API Error")

    # Run (should not raise)
    try:
        await manager.check_and_water()
    except Exception:
        pytest.fail("check_and_water raised exception on API error")

    # Verify no watering
    assert not manager.ha_client.call_service.called
