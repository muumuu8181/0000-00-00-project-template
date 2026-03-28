# Structured Log Parser

A Python library to parse, filter, and analyze structured logs (Apache, Nginx, JSON, Syslog, etc.).

## Features

- **Multi-format Support**: Parse Apache (Common/Combined), Nginx, Syslog, and JSON logs.
- **Customizable**: Easy to extend with custom regex patterns.
- **Filtering**: Filter logs by level, time range, or regex patterns on any field.
- **Aggregation**: Count logs by level, field values, or over time intervals.
- **Type-safe**: Fully typed with Python type hints.

## Installation

```bash
git clone https://github.com/yourusername/369-log-parser-py.git
cd 369-log-parser-py
make install
```

## Usage

### Parsing Logs

```python
from log_parser import ApacheCombinedParser, JsonLogParser, LogEntry

# Parse Apache Combined Log
apache_line = '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"'
parser = ApacheCombinedParser()
entry = parser.parse_line(apache_line)

print(entry.timestamp) # 2000-10-10 13:55:36-07:00
print(entry.message)   # GET /apache_pb.gif HTTP/1.0
print(entry.extra["status"]) # 200

# Parse JSON Log
json_line = '{"timestamp": "2023-10-27T10:00:00Z", "level": "INFO", "message": "Login success", "user": "alice"}'
json_parser = JsonLogParser(timestamp_format="%Y-%m-%dT%H:%M:%S%z")
entry = json_parser.parse_line(json_line)

print(entry.level) # INFO
print(entry.extra["user"]) # alice
```

### Analyzing Logs

```python
from log_parser import LogAnalyzer, LogEntry
from datetime import datetime

entries = [entry1, entry2, ...] # List of LogEntry objects
analyzer = LogAnalyzer(entries)

# Filter by level
errors = analyzer.filter_by_level("ERROR")

# Filter by time range
start = datetime(2023, 10, 27, 9, 0, 0)
end = datetime(2023, 10, 27, 11, 0, 0)
morning_logs = analyzer.filter_by_time_range(start, end)

# Aggregation
print(analyzer.count_by_level())
# {'INFO': 10, 'ERROR': 2}

print(analyzer.count_by_field("status"))
# {'200': 8, '404': 2}

print(analyzer.count_over_time("1h"))
# {'2023-10-27 10:00': 5, '2023-10-27 11:00': 7}
```

## API Reference

### Parsers

- `LogParser` (Abstract Base Class)
- `JsonLogParser(timestamp_key, level_key, message_key, timestamp_format)`
- `RegexLogParser(pattern, date_format)`
- `ApacheCommonParser`
- `ApacheCombinedParser`
- `NginxCombinedParser`
- `NginxErrorParser`
- `SyslogParser`

### Models

- `LogEntry(timestamp, level, message, raw, extra, source)`

### Analyzer

- `LogAnalyzer(entries)`
  - `filter_by_level(level)`
  - `filter_by_time_range(start, end)`
  - `filter_by_pattern(field, pattern)`
  - `count_by_level()`
  - `count_by_field(field)`
  - `count_over_time(interval)`

## Development

Run tests and linting:

```bash
make check
```
