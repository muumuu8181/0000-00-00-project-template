import io
from typing import List, Tuple

from src.analytics import generate_weekly_trend_image


def test_generate_weekly_trend_image_empty() -> None:
    stats: List[Tuple[str, float, int]] = []
    buf = generate_weekly_trend_image(stats)
    assert isinstance(buf, io.BytesIO)
    assert buf.getbuffer().nbytes > 0
    # Check if it starts with PNG magic number
    buf.seek(0)
    assert buf.read(8) == b"\x89PNG\r\n\x1a\n"


def test_generate_weekly_trend_image_with_data() -> None:
    stats: List[Tuple[str, float, int]] = [
        ("2024-01-01", 3.5, 10),
        ("2024-01-02", 4.0, 5),
        ("2024-01-03", 2.5, 8),
    ]
    buf = generate_weekly_trend_image(stats)
    assert isinstance(buf, io.BytesIO)
    assert buf.getbuffer().nbytes > 0
    # Check PNG signature
    buf.seek(0)
    assert buf.read(8) == b"\x89PNG\r\n\x1a\n"
