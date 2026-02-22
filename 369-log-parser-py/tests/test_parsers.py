import pytest
from datetime import datetime
from log_parser import (
    ApacheCombinedParser,
    ApacheCommonParser,
    JsonLogParser,
    LogParserError,
    SyslogParser,
    NginxErrorParser,
)


def test_json_parser(sample_json_log):
    parser = JsonLogParser(timestamp_format="%Y-%m-%dT%H:%M:%S%z")
    entry = parser.parse_line(sample_json_log)
    assert entry.timestamp.year == 2023
    assert entry.level == "INFO"
    assert entry.message == "User logged in"
    assert entry.extra["user_id"] == 123


def test_json_parser_invalid():
    parser = JsonLogParser()
    with pytest.raises(LogParserError, match="Invalid JSON"):
        parser.parse_line("{invalid json")


def test_json_parser_empty():
    parser = JsonLogParser()
    with pytest.raises(LogParserError, match="Empty line"):
        parser.parse_line("")


def test_apache_common_parser(sample_apache_common_log):
    parser = ApacheCommonParser()
    entry = parser.parse_line(sample_apache_common_log)
    assert entry.timestamp.year == 2000
    assert entry.extra["host"] == "127.0.0.1"
    assert entry.extra["status"] == "200"
    assert entry.message == "GET /apache_pb.gif HTTP/1.0"


def test_apache_combined_parser(sample_apache_combined_log):
    parser = ApacheCombinedParser()
    entry = parser.parse_line(sample_apache_combined_log)
    assert entry.timestamp.year == 2000
    assert entry.extra["user_agent"] == "Mozilla/4.08 [en] (Win98; I ;Nav)"
    assert entry.extra["referer"] == "http://www.example.com/start.html"


def test_syslog_parser(sample_syslog):
    parser = SyslogParser()
    entry = parser.parse_line(sample_syslog)
    # Year is current year
    assert entry.timestamp.year == datetime.now().year
    assert entry.timestamp.month == 10
    assert entry.extra["host"] == "mymachine"
    assert entry.extra["app"] == "su"
    assert entry.message == "'su root' failed for lonvick on /dev/pts/8"


def test_syslog_parser_fail():
    parser = SyslogParser()
    with pytest.raises(LogParserError):
        parser.parse_line("Invalid log line")


def test_nginx_error_parser(sample_nginx_error_log):
    parser = NginxErrorParser()
    entry = parser.parse_line(sample_nginx_error_log)
    assert entry.timestamp.year == 2023
    assert entry.level == "error"
    # message captures the rest
    assert "open()" in entry.message
    assert entry.extra["pid"] == "123"
    assert entry.extra["tid"] == "123"


def test_apache_common_parser_malformed():
    parser = ApacheCommonParser()
    with pytest.raises(LogParserError, match="Line does not match"):
        parser.parse_line("Invalid apache log")
