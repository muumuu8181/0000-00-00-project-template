from src.models import Alert, Severity


def test_add_and_get_alert(repo):
    alert = Alert(
        source="test_source",
        alert_type="test_type",
        message="Test alert",
        severity=Severity.INFO,
    )
    saved_alert = repo.add_alert(alert)
    assert saved_alert.id is not None

    alerts = repo.get_alerts()
    assert len(alerts) == 1
    assert alerts[0].source == "test_source"
    assert alerts[0].message == "Test alert"


def test_get_latest_alert(repo):
    alert1 = Alert(source="cam1", alert_type="motion", message="m1")
    alert2 = Alert(source="cam1", alert_type="motion", message="m2")

    repo.add_alert(alert1)
    repo.add_alert(alert2)

    latest = repo.get_latest_alert("cam1", "motion")
    assert latest.message == "m2"


def test_get_latest_alert_none(repo):
    latest = repo.get_latest_alert("nonexistent", "type")
    assert latest is None
