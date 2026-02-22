use crate::models::{LogEntry, LogLevel};
use nom::{
    combinator::{map_res, rest},
    IResult,
};
use serde_json::Value;

pub fn parse_json(input: &str) -> IResult<&str, LogEntry> {
    // Parse the whole line as JSON
    map_res(rest, |s: &str| {
        let v: Value = serde_json::from_str(s)?;

        let message = v.get("message")
            .or_else(|| v.get("msg"))
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();

        let timestamp = v.get("timestamp")
            .or_else(|| v.get("time"))
            .or_else(|| v.get("date"))
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());

        let level_str = v.get("level")
            .and_then(|v| v.as_str())
            .unwrap_or("UNKNOWN");
        let level = LogLevel::from(level_str);

        let mut entry = LogEntry::new(message);
        entry.timestamp = timestamp;
        entry.level = Some(level);
        entry.service = v.get("service").and_then(|v| v.as_str()).map(|s| s.to_string());

        if let Value::Object(map) = v {
            for (k, val) in map {
                // Exclude fields we already mapped to LogEntry struct
                if k != "message" && k != "msg" &&
                   k != "timestamp" && k != "time" && k != "date" &&
                   k != "level" && k != "service" {
                    entry.fields.insert(k, val);
                }
            }
        }

        Ok::<LogEntry, serde_json::Error>(entry)
    })(input)
}
