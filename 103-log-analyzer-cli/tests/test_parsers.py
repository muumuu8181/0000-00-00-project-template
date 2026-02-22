from datetime import datetime, timezone
from pathlib import Path

import pytest

from log_analyzer.parsers import ApacheParser, JsonParser, NginxParser, RegexParser

# Sample Log Lines

JSON_LOG = (
    '{"timestamp": 1678886400, "method": "GET", "path": "/api/v1/users", '
    '"status": 200, "size": 1024, "time_taken": 0.15}'
)
JSON_LOG_ISO = (
    '{"time": "2023-03-15T16:00:00Z", "method": "POST", "url": "/login", '
    '"status_code": 201, "response_size": 512, "response_time": 0.5}'
)
JSON_INVALID = '{"timestamp": "invalid", "method": "GET"}'
JSON_MALFORMED = "{not valid json}"

APACHE_LOG = (
    '127.0.0.1 - - [15/Mar/2023:16:00:00 +0000] "GET /index.html HTTP/1.1" 200 2326'
)
APACHE_LOG_COMBINED = (
    '127.0.0.1 - - [15/Mar/2023:16:00:00 +0000] "GET /index.html HTTP/1.1" 200 2326 '
    '"http://example.com" "Mozilla/5.0"'
)
APACHE_INVALID = "Invalid Line"

NGINX_LOG = (
    '192.168.1.1 - - [15/Mar/2023:16:00:00 +0000] "POST /api/data HTTP/1.1" '
    '201 500 "-" "curl/7.68.0"'
)


class TestJsonParser:
    def test_parse_valid_unix_timestamp(self):
        parser = JsonParser()
        entry = parser.parse_line(JSON_LOG)
        assert entry is not None
        # 1678886400 is 13:20:00 UTC
        assert entry.timestamp == datetime(2023, 3, 15, 13, 20, 0, tzinfo=timezone.utc)
        assert entry.method == "GET"
        assert entry.path == "/api/v1/users"
        assert entry.status_code == 200
        assert entry.response_size == 1024
        assert entry.response_time == 0.15

    def test_parse_valid_iso_timestamp(self):
        parser = JsonParser()
        entry = parser.parse_line(JSON_LOG_ISO)
        assert entry is not None
        assert entry.timestamp == datetime(2023, 3, 15, 16, 0, 0, tzinfo=timezone.utc)
        assert entry.method == "POST"
        assert entry.path == "/login"
        assert entry.status_code == 201
        assert entry.response_size == 512
        assert entry.response_time == 0.5

    def test_parse_invalid(self):
        parser = JsonParser()
        assert parser.parse_line(JSON_INVALID) is None
        assert parser.parse_line(JSON_MALFORMED) is None
        assert parser.parse_line("") is None


class TestApacheParser:
    def test_parse_common(self):
        parser = ApacheParser()
        entry = parser.parse_line(APACHE_LOG)
        assert entry is not None
        # Verify timestamp parsing with timezone
        # 15/Mar/2023:16:00:00 +0000
        expected = datetime(2023, 3, 15, 16, 0, 0, tzinfo=timezone.utc)
        assert entry.timestamp == expected
        assert entry.method == "GET"
        assert entry.path == "/index.html"
        assert entry.status_code == 200
        assert entry.response_size == 2326

    def test_parse_combined(self):
        parser = ApacheParser()
        entry = parser.parse_line(APACHE_LOG_COMBINED)
        assert entry is not None
        assert entry.method == "GET"
        assert entry.status_code == 200

    def test_parse_invalid(self):
        parser = ApacheParser()
        assert parser.parse_line(APACHE_INVALID) is None


class TestNginxParser:
    def test_parse_default(self):
        parser = NginxParser()
        entry = parser.parse_line(NGINX_LOG)
        assert entry is not None
        expected = datetime(2023, 3, 15, 16, 0, 0, tzinfo=timezone.utc)
        assert entry.timestamp == expected
        assert entry.method == "POST"
        assert entry.path == "/api/data"
        assert entry.status_code == 201
        assert entry.response_size == 500


class TestRegexParser:
    def test_custom_regex(self):
        # Pattern for: [TIMESTAMP] METHOD PATH STATUS
        pattern = (
            r"^\[(?P<timestamp>.*?)\] (?P<method>\w+) "
            r"(?P<path>\S+) (?P<status>\d+)$"
        )
        log_line = "[15/Mar/2023:16:00:00 +0000] DELETE /resource 204"

        parser = RegexParser(pattern, date_format="%d/%b/%Y:%H:%M:%S %z")
        entry = parser.parse_line(log_line)

        assert entry is not None
        assert entry.timestamp == datetime(2023, 3, 15, 16, 0, 0, tzinfo=timezone.utc)
        assert entry.method == "DELETE"
        assert entry.path == "/resource"
        assert entry.status_code == 204
        assert entry.response_size == 0  # Default

    def test_invalid_regex_compilation(self):
        with pytest.raises(ValueError):
            RegexParser(r"(?P<unclosed_group")


def test_parse_file(tmp_path):
    log_file = tmp_path / "test.log"
    log_file.write_text(
        f"{APACHE_LOG}\n{APACHE_INVALID}\n{APACHE_LOG_COMBINED}", encoding="utf-8"
    )

    parser = ApacheParser()
    entries = list(parser.parse_file(log_file))

    assert len(entries) == 2
    assert entries[0].path == "/index.html"
    assert entries[1].path == "/index.html"


def test_parse_file_not_found():
    parser = ApacheParser()
    with pytest.raises(FileNotFoundError):
        list(parser.parse_file(Path("nonexistent.log")))
