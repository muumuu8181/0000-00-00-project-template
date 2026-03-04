def test_initialization(router):
    """Test that the app initializes correctly and listens for events."""
    assert len(router.listen_event_calls) == 2
    events = [call["event"] for call in router.listen_event_calls]
    assert "SMART_NOTIFY" in events
    assert "SMART_NOTIFY_ACK" in events


def test_notification_routing_normal(router):
    """Test normal notification routing to an active user."""
    # Setup state: Alice is home, Bob is home
    router.set_state("person.alice", "home")
    router.set_state("person.bob", "home")
    router.set_state("input_boolean.sleep_mode", "off")

    # Send notification
    event_data = {"message": "Hello World", "priority": "normal", "title": "Test"}
    router.handle_notify("SMART_NOTIFY", event_data, {})

    # Verify calls
    assert len(router.service_calls) == 2
    services = [call["service"] for call in router.service_calls]
    assert "notify/mobile_app_alice" in services
    assert "notify/mobile_app_bob" in services


def test_notification_routing_away(router):
    """Test that notifications are not sent to away users."""
    router.set_state("person.alice", "home")
    router.set_state("person.bob", "not_home")
    router.set_state("input_boolean.sleep_mode", "off")

    event_data = {"message": "Hello Alice", "priority": "normal"}
    router.handle_notify("SMART_NOTIFY", event_data, {})

    assert len(router.service_calls) == 1
    assert router.service_calls[0]["service"] == "notify/mobile_app_alice"


def test_sleep_suppression(router):
    """Test that low priority notifications are suppressed during sleep."""
    router.set_state("person.alice", "home")
    router.set_state("input_boolean.sleep_mode", "on")

    event_data = {"message": "Low Priority Alert", "priority": "low"}
    router.handle_notify("SMART_NOTIFY", event_data, {})

    # Should be suppressed
    assert len(router.service_calls) == 0

    # Check logs for suppression message
    logs = [log["message"] for log in router.logs]
    assert any("Suppressing notification" in log for log in logs)


def test_sleep_override(router):
    """Test that high priority notifications override sleep mode."""
    router.set_state("person.alice", "home")
    router.set_state("input_boolean.sleep_mode", "on")

    event_data = {"message": "High Priority Alert", "priority": "high"}
    router.handle_notify("SMART_NOTIFY", event_data, {})

    assert len(router.service_calls) == 1
    assert router.service_calls[0]["service"] == "notify/mobile_app_alice"
    # Check if critical sound data is present
    kwargs = router.service_calls[0]["kwargs"]
    assert "data" in kwargs
    assert kwargs["data"]["priority"] == "high"


def test_escalation_schedule(router):
    """Test that critical notifications schedule an escalation."""
    router.set_state("person.alice", "home")
    router.set_state("input_boolean.sleep_mode", "off")

    event_data = {
        "message": "Critical Alert",
        "priority": "critical",
        "notification_id": "crit_123",
    }
    router.handle_notify("SMART_NOTIFY", event_data, {})

    # Check notification sent
    assert len(router.service_calls) >= 1

    # Check escalation scheduled
    assert len(router.scheduler_calls) == 1
    schedule = router.scheduler_calls[0]
    assert schedule["seconds"] == 60  # From config fixture
    assert schedule["kwargs"]["notification_id"] == "crit_123"
    assert "crit_123" in router.escalation_handles


def test_escalation_execution(router):
    """Test that the escalation callback sends a backup notification."""
    # Manually trigger the callback
    callback_kwargs = {
        "notification_id": "crit_123",
        "title": "Critical Alert",
        "message": "Something is wrong",
    }

    # Simulate escalation handle existing
    router.escalation_handles["crit_123"] = "handle_1"

    router.escalate(callback_kwargs)

    # Should call backup service
    # backup target is notify.mobile_app_backup -> notify/mobile_app_backup
    assert len(router.service_calls) == 1
    service_call = router.service_calls[0]
    assert service_call["service"] == "notify/mobile_app_backup"
    assert "ESCALATED" in service_call["kwargs"]["title"]

    # Handle should be removed
    assert "crit_123" not in router.escalation_handles


def test_escalation_ack(router):
    """Test that acknowledgement cancels the escalation."""
    # Setup escalation
    router.set_state("person.alice", "home")
    event_data = {
        "message": "Critical Alert",
        "priority": "critical",
        "notification_id": "crit_123",
    }
    router.handle_notify("SMART_NOTIFY", event_data, {})

    assert len(router.scheduler_calls) == 1
    handle = router.scheduler_calls[0]["handle"]
    assert "crit_123" in router.escalation_handles

    # Send ACK
    ack_data = {"notification_id": "crit_123"}
    router.handle_ack("SMART_NOTIFY_ACK", ack_data, {})

    # Check cancellation
    assert len(router.cancel_timer_calls) == 1
    assert router.cancel_timer_calls[0] == handle
    assert "crit_123" not in router.escalation_handles


def test_database_logging(router):
    """Test that notifications are logged to the database."""
    router.set_state("person.alice", "home")
    event_data = {"message": "DB Test", "priority": "normal", "target_user": "alice"}
    router.handle_notify("SMART_NOTIFY", event_data, {})

    # Check DB
    notifications = router.db.get_recent_notifications()
    assert len(notifications) == 1
    # notifications table: id, timestamp, target, message, priority, status, escalated
    entry = notifications[0]
    assert entry[2] == "alice"  # target
    assert entry[3] == "DB Test"  # message
    assert entry[4] == "normal"  # priority
    assert entry[5] == "SENT"  # status
