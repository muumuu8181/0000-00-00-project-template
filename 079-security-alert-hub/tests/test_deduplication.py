from datetime import datetime, timedelta

from src.deduplication import DeduplicationService
from src.models import Alert


def test_deduplication(repo):
    service = DeduplicationService(repo)
    service.window_seconds = 10  # Shorten window for test

    # Base time
    base_time = datetime(2023, 1, 1, 12, 0, 0)

    alert1 = Alert(source="s1", alert_type="t1", message="m1", timestamp=base_time)

    # Process alert 1: Should be saved
    assert service.process_alert(alert1) is True

    # Process duplicate (same source/type, +5s)
    alert2 = Alert(
        source="s1",
        alert_type="t1",
        message="m2",
        timestamp=base_time + timedelta(seconds=5),
    )
    assert service.process_alert(alert2) is False

    # Process non-duplicate (different source)
    alert3 = Alert(
        source="s2",
        alert_type="t1",
        message="m3",
        timestamp=base_time + timedelta(seconds=5),
    )
    assert service.process_alert(alert3) is True

    # Process non-duplicate (different type)
    alert4 = Alert(
        source="s1",
        alert_type="t2",
        message="m4",
        timestamp=base_time + timedelta(seconds=5),
    )
    assert service.process_alert(alert4) is True

    # Process after window (+11s from last saved s1/t1, which was alert1 at base_time)
    # Note: alert2 was not saved.
    alert5 = Alert(
        source="s1",
        alert_type="t1",
        message="m5",
        timestamp=base_time + timedelta(seconds=11),
    )
    assert service.process_alert(alert5) is True
