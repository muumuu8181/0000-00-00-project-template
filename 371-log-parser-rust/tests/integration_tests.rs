use log_parser::{LogFormat, LogProcessor, filter::FilterCondition, filter::LogFilter, models::LogLevel, parsers::custom::CustomLogParser};
use std::io::Cursor;

#[test]
fn test_apache_common() {
    let log = r#"127.0.0.1 - - [28/Feb/2021:12:34:56 +0000] "GET / HTTP/1.1" 200 1234"#;
    let mut processor = LogProcessor::new(LogFormat::ApacheCommon);
    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 1);
    assert_eq!(entries[0].message, "GET / HTTP/1.1");
    assert_eq!(entries[0].level, Some(LogLevel::INFO));
    assert_eq!(entries[0].fields.get("status").unwrap().as_str().unwrap(), "200");
    assert_eq!(entries[0].fields.get("size").unwrap().as_u64().unwrap(), 1234);
}

#[test]
fn test_apache_combined() {
    let log = r#"127.0.0.1 - - [28/Feb/2021:12:34:56 +0000] "GET / HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0""#;
    let mut processor = LogProcessor::new(LogFormat::ApacheCombined);
    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 1);
    assert_eq!(entries[0].fields.get("referer").unwrap().as_str().unwrap(), "http://example.com");
    assert_eq!(entries[0].fields.get("user_agent").unwrap().as_str().unwrap(), "Mozilla/5.0");
}

#[test]
fn test_json() {
    let log = r#"{"timestamp": "2021-02-28T12:34:56Z", "level": "ERROR", "message": "Something went wrong", "service": "auth"}"#;
    let mut processor = LogProcessor::new(LogFormat::Json);
    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 1);
    assert_eq!(entries[0].level, Some(LogLevel::ERROR));
    assert_eq!(entries[0].message, "Something went wrong");
    assert_eq!(entries[0].service.as_deref(), Some("auth"));
}

#[test]
fn test_syslog_bsd() {
    let log = r#"<34>Oct 11 22:14:15 mymachine su: 'su root' failed for lonvick on /dev/pts/8"#;
    let mut processor = LogProcessor::new(LogFormat::SyslogBSD);
    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 1);
    assert_eq!(entries[0].service.as_deref(), Some("su"));
    assert_eq!(entries[0].message, "'su root' failed for lonvick on /dev/pts/8");
    // Priority 34: Facility 4 (Auth), Severity 2 (Crit) -> FATAL in our mapping
    assert_eq!(entries[0].level, Some(LogLevel::FATAL));
}

#[test]
fn test_custom_parser() {
    // Pattern: %{IP:ip} %{WORD:method} %{INT:status}
    let pattern = "%{IP:ip} %{WORD:method} %{INT:status}";
    let parser = CustomLogParser::new(pattern).unwrap();
    let mut processor = LogProcessor::new(LogFormat::Custom(parser));

    let log = "192.168.1.1 GET 200";
    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 1);
    assert_eq!(entries[0].fields.get("ip").unwrap().as_str().unwrap(), "192.168.1.1");
    assert_eq!(entries[0].fields.get("method").unwrap().as_str().unwrap(), "GET");
    assert_eq!(entries[0].fields.get("status").unwrap().as_str().unwrap(), "200");
}

#[test]
fn test_filtering() {
    let log = r#"
    {"level": "INFO", "message": "info"}
    {"level": "ERROR", "message": "error"}
    {"level": "WARN", "message": "warn"}
    "#;

    let mut processor = LogProcessor::new(LogFormat::Json);
    let mut filter = LogFilter::new();
    filter.add_condition(FilterCondition::LevelGe(LogLevel::WARN));
    processor.set_filter(filter);

    let entries = processor.process(Cursor::new(log)).unwrap();

    assert_eq!(entries.len(), 2); // ERROR and WARN
    assert!(entries.iter().any(|e| e.level == Some(LogLevel::ERROR)));
    assert!(entries.iter().any(|e| e.level == Some(LogLevel::WARN)));
}

#[test]
fn test_stats() {
    let log = r#"
    {"level": "INFO", "service": "api", "message": "1"}
    {"level": "ERROR", "service": "db", "message": "2"}
    {"level": "INFO", "service": "api", "message": "3"}
    "#;

    let mut processor = LogProcessor::new(LogFormat::Json);
    processor.process(Cursor::new(log)).unwrap();

    let stats = processor.get_stats();
    assert_eq!(stats.total_count, 3);
    assert_eq!(*stats.level_counts.get(&LogLevel::INFO).unwrap(), 2);
    assert_eq!(*stats.level_counts.get(&LogLevel::ERROR).unwrap(), 1);
    assert_eq!(*stats.service_counts.get("api").unwrap(), 2);
}
