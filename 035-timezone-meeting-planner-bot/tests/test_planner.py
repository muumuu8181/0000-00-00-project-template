import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from src.planner import convert_to_others, find_common_slots


class TestPlanner:
    def test_convert_to_others_simple(self):
        # UTC to US/Pacific
        # 2024-05-20 15:00 UTC -> 08:00 PDT (-07:00)
        user_tzs = {1: "US/Pacific"}
        results = convert_to_others("2024-05-20 15:00", "UTC", user_tzs)

        # Check expected string format: 'YYYY-MM-DD HH:mm ZZ'
        assert "2024-05-20 08:00 -07:00" in results[1]

    def test_convert_to_others_from_tz(self):
        # 15:00 US/Pacific -> UTC
        # 15:00 PDT is 22:00 UTC.
        user_tzs = {1: "UTC"}
        results = convert_to_others("2024-05-20 15:00", "US/Pacific", user_tzs)

        assert "2024-05-20 22:00 +00:00" in results[1]

    def test_find_common_slots_utc(self):
        # Both in UTC, overlap 9-17 (8 slots: 9,10,11,12,13,14,15,16)
        user_tzs = {1: "UTC", 2: "UTC"}
        slots = find_common_slots("2024-05-20", user_tzs)
        assert len(slots) == 8
        assert "2024-05-20 09:00 +00:00" in slots
        assert "2024-05-20 16:00 +00:00" in slots

    def test_find_common_slots_no_overlap(self):
        # UTC vs UTC+12 (Pacific/Auckland)
        user_tzs = {1: "UTC", 2: "Pacific/Auckland"}
        slots = find_common_slots("2024-05-20", user_tzs)
        assert len(slots) == 0

    def test_find_common_slots_partial_overlap(self):
        # UTC vs Europe/Paris (UTC+2 in Summer)
        user_tzs = {1: "UTC", 2: "Europe/Paris"}
        slots = find_common_slots("2024-05-20", user_tzs)

        assert "2024-05-20 14:00 +00:00" in slots
        assert "2024-05-20 15:00 +00:00" not in slots
        assert len(slots) == 6
