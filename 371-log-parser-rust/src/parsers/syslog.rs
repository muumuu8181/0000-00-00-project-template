use crate::models::{LogEntry, LogLevel};
use crate::parsers::common::*;
use nom::{
    bytes::complete::{tag, take, take_until},
    character::complete::{char, digit1, space1},
    combinator::{map_res, rest},
    sequence::{delimited, terminated},
    IResult,
};
use std::str::FromStr;
use serde_json::Value;

pub fn parse_u8(input: &str) -> IResult<&str, u8> {
    map_res(digit1, FromStr::from_str)(input)
}

pub fn parse_syslog_pri(input: &str) -> IResult<&str, u8> {
    delimited(char('<'), parse_u8, char('>'))(input)
}

// RFC 3164 Timestamp: Mmm dd hh:mm:ss (15 chars, but sometimes day is space padded)
// Actually standard says "Mmm dd hh:mm:ss".
// If strict, we can parse it. For now, let's just grab until next logical part.
// But standard syslog has no year.
pub fn parse_syslog_timestamp_bsd(input: &str) -> IResult<&str, &str> {
    // MMM DD HH:MM:SS
    // Just take 15 chars for simplicity as per RFC 3164
    take(15usize)(input)
}

pub fn parse_syslog_bsd(input: &str) -> IResult<&str, LogEntry> {
    let (input, pri) = parse_syslog_pri(input)?;
    let (input, timestamp) = terminated(parse_syslog_timestamp_bsd, space1)(input)?;
    let (input, hostname) = terminated(parse_word, space1)(input)?;

    // Tag usually ends with : or [pid]:
    // Let's take until ": "
    let (input, tag_content) = terminated(take_until(":"), tag(":"))(input)?;
    let (input, _) = space1(input)?;
    let (input, msg) = rest(input)?;

    let mut entry = LogEntry::new(msg.to_string());
    entry.timestamp = Some(timestamp.to_string());
    entry.service = Some(tag_content.to_string());

    // Calculate level from PRI
    // Priority = Facility * 8 + Severity
    let severity = pri & 7;
    entry.level = Some(match severity {
        0 => LogLevel::FATAL, // Emergency
        1 => LogLevel::FATAL, // Alert
        2 => LogLevel::FATAL, // Critical
        3 => LogLevel::ERROR, // Error
        4 => LogLevel::WARN,  // Warning
        5 => LogLevel::INFO,  // Notice
        6 => LogLevel::INFO,  // Informational
        7 => LogLevel::DEBUG, // Debug
        _ => LogLevel::UNKNOWN,
    });

    entry.fields.insert("hostname".to_string(), Value::String(hostname.to_string()));
    entry.fields.insert("priority".to_string(), Value::Number(pri.into()));

    Ok((input, entry))
}
