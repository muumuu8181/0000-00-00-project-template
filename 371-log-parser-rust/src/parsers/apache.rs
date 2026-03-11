use crate::models::{LogEntry, LogLevel};
use crate::parsers::common::*;
use nom::{
    character::complete::{space1},
    sequence::{terminated},
    IResult,
};
use serde_json::Value;

pub fn parse_apache_common(input: &str) -> IResult<&str, LogEntry> {
    let (input, ip) = terminated(parse_word, space1)(input)?;
    let (input, _ident) = terminated(parse_word, space1)(input)?; // Usually -
    let (input, user) = terminated(parse_word, space1)(input)?;
    let (input, timestamp) = terminated(parse_bracketed_string, space1)(input)?;
    let (input, request) = terminated(parse_quoted_string, space1)(input)?;
    let (input, status) = terminated(parse_word, space1)(input)?;
    let (input, size) = parse_word(input)?; // Can be - or digits

    let mut entry = LogEntry::new(request.to_string());
    entry.timestamp = Some(timestamp.to_string());
    entry.service = Some("apache".to_string());

    // Status to level mapping (simple heuristic)
    if let Ok(code) = status.parse::<u16>() {
        if code >= 500 {
            entry.level = Some(LogLevel::ERROR);
        } else if code >= 400 {
            entry.level = Some(LogLevel::WARN);
        } else {
            entry.level = Some(LogLevel::INFO);
        }
    }

    entry.fields.insert("client_ip".to_string(), Value::String(ip.to_string()));
    if user != "-" {
        entry.fields.insert("user".to_string(), Value::String(user.to_string()));
    }
    entry.fields.insert("status".to_string(), Value::String(status.to_string()));
    if size != "-" {
        if let Ok(s) = size.parse::<u64>() {
             entry.fields.insert("size".to_string(), Value::Number(s.into()));
        } else {
             entry.fields.insert("size".to_string(), Value::String(size.to_string()));
        }
    }

    Ok((input, entry))
}

pub fn parse_apache_combined(input: &str) -> IResult<&str, LogEntry> {
    // Re-use common logic part? Or rewrite for simplicity.
    // IP - - [Date] "Request" Status Size "Referer" "UserAgent"

    let (input, ip) = terminated(parse_word, space1)(input)?;
    let (input, _ident) = terminated(parse_word, space1)(input)?;
    let (input, user) = terminated(parse_word, space1)(input)?;
    let (input, timestamp) = terminated(parse_bracketed_string, space1)(input)?;
    let (input, request) = terminated(parse_quoted_string, space1)(input)?;
    let (input, status) = terminated(parse_word, space1)(input)?;
    let (input, size) = terminated(parse_word, space1)(input)?;
    let (input, referer) = terminated(parse_quoted_string, space1)(input)?;
    let (input, user_agent) = parse_quoted_string(input)?; // Might have trailing spaces?

    let mut entry = LogEntry::new(request.to_string());
    entry.timestamp = Some(timestamp.to_string());
    entry.service = Some("apache".to_string());

     // Status to level mapping
    if let Ok(code) = status.parse::<u16>() {
        if code >= 500 {
            entry.level = Some(LogLevel::ERROR);
        } else if code >= 400 {
            entry.level = Some(LogLevel::WARN);
        } else {
            entry.level = Some(LogLevel::INFO);
        }
    }

    entry.fields.insert("client_ip".to_string(), Value::String(ip.to_string()));
    if user != "-" {
        entry.fields.insert("user".to_string(), Value::String(user.to_string()));
    }
    entry.fields.insert("status".to_string(), Value::String(status.to_string()));
    if size != "-" {
        if let Ok(s) = size.parse::<u64>() {
             entry.fields.insert("size".to_string(), Value::Number(s.into()));
        }
    }
    entry.fields.insert("referer".to_string(), Value::String(referer.to_string()));
    entry.fields.insert("user_agent".to_string(), Value::String(user_agent.to_string()));

    Ok((input, entry))
}
