import pytz


def is_valid_timezone(tz_name: str) -> bool:
    try:
        pytz.timezone(tz_name)
        return True
    except pytz.UnknownTimeZoneError:
        return False
