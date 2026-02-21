import arrow
import pytz
from typing import List, Dict, Optional, Any


def convert_to_others(
    time_str: str, from_tz: str, user_timezones: Dict[Any, str]
) -> Dict[Any, str]:
    """
    Takes a time string (e.g. "2024-05-21 15:00"), interprets it in `from_tz`,
    and converts it to each timezone in `user_timezones`.
    Returns a dict {user_name: time_string}.
    """
    try:
        # Parse loosely
        dt = arrow.get(time_str)
        # Interpret the parsed time as being in `from_tz`
        # This keeps the wall time (e.g. 15:00) but sets the timezone.
        dt = dt.replace(tzinfo=from_tz)
    except Exception:
        raise ValueError(f"Could not parse time: {time_str}")

    results = {}
    for user, tz in user_timezones.items():
        try:
            converted = dt.to(tz)
            results[user] = converted.format("YYYY-MM-DD HH:mm ZZ")
        except Exception:
            results[user] = "Invalid Timezone"

    return results


def find_common_slots(
    date_str: str, user_timezones: Dict[Any, str], start_hour: int = 9, end_hour: int = 17
) -> List[str]:
    """
    Finds hourly slots on the given date (UTC) where it's between start_hour and end_hour
    for ALL users in their respective timezones.

    date_str: "YYYY-MM-DD"
    """
    valid_slots = []

    try:
        # Start at 00:00 UTC on that day
        # We need a robust parser for date_str
        base_day = arrow.get(date_str)
        # Ensure we start at midnight UTC
        base_day = base_day.floor("day").replace(tzinfo="UTC")
    except Exception:
        raise ValueError("Invalid date format. Use YYYY-MM-DD")

    # Check 24 hours of that UTC day
    for i in range(24):
        candidate = base_day.shift(hours=i)
        all_ok = True

        for user, tz_name in user_timezones.items():
            try:
                user_time = candidate.to(tz_name)
                # Check if within working hours
                # start_hour <= hour < end_hour
                if not (start_hour <= user_time.hour < end_hour):
                    all_ok = False
                    break
            except Exception:
                all_ok = False
                break

        if all_ok:
            valid_slots.append(candidate.format("YYYY-MM-DD HH:mm ZZ"))

    return valid_slots
