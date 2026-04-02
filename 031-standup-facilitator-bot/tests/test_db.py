import pytest

from src.db import (
    add_user,
    get_active_users,
    get_config_value,
    get_todays_standups,
    remove_user,
    save_standup,
    set_config_value,
)


@pytest.mark.asyncio
async def test_user_operations(db: None) -> None:
    """Test adding and removing users."""
    await add_user(12345, "testuser")

    users = await get_active_users()
    assert len(users) == 1
    assert users[0]["username"] == "testuser"
    assert users[0]["discord_id"] == 12345

    # Test update username on conflict
    await add_user(12345, "updateduser")
    users = await get_active_users()
    assert len(users) == 1
    assert users[0]["username"] == "updateduser"

    # Test remove user
    await remove_user(12345)
    users = await get_active_users()
    assert len(users) == 0


@pytest.mark.asyncio
async def test_standup_operations(db: None) -> None:
    """Test saving and retrieving standups."""
    user_id = 98765
    await add_user(user_id, "standupuser")

    # Save standup
    await save_standup(user_id, "Done A", "Doing B", "None")

    # Retrieve today's standups
    standups = await get_todays_standups()
    assert len(standups) == 1
    assert standups[0]["username"] == "standupuser"
    assert standups[0]["q1"] == "Done A"
    assert standups[0]["q2"] == "Doing B"
    assert standups[0]["q3"] == "None"

    # Update standup (same day)
    await save_standup(user_id, "Done A+", "Doing B+", "None+")
    standups = await get_todays_standups()
    assert len(standups) == 1
    assert standups[0]["q1"] == "Done A+"
    assert standups[0]["q2"] == "Doing B+"
    assert standups[0]["q3"] == "None+"


@pytest.mark.asyncio
async def test_config_operations(db: None) -> None:
    """Test setting and getting config values."""
    await set_config_value("test_key", "test_val")
    val = await get_config_value("test_key")
    assert val == "test_val"

    # Update config
    await set_config_value("test_key", "new_val")
    val = await get_config_value("test_key")
    assert val == "new_val"

    # Non-existent key
    val = await get_config_value("missing_key")
    assert val is None
