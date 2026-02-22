use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use serde_json::Value;

/// Represents the severity level of a log entry.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum LogLevel {
    DEBUG,
    INFO,
    WARN,
    ERROR,
    FATAL,
    TRACE,
    UNKNOWN,
}

impl From<&str> for LogLevel {
    fn from(s: &str) -> Self {
        match s.to_uppercase().as_str() {
            "DEBUG" => LogLevel::DEBUG,
            "INFO" => LogLevel::INFO,
            "WARN" | "WARNING" => LogLevel::WARN,
            "ERROR" | "ERR" => LogLevel::ERROR,
            "FATAL" | "CRIT" | "CRITICAL" | "EMERG" | "EMERGENCY" => LogLevel::FATAL,
            "TRACE" => LogLevel::TRACE,
            _ => LogLevel::UNKNOWN,
        }
    }
}

/// Represents a parsed log entry with extracted fields.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct LogEntry {
    /// The timestamp of the log entry, ideally in ISO 8601 format.
    pub timestamp: Option<String>,
    /// The name of the service or application that generated the log.
    pub service: Option<String>,
    /// The severity level of the log entry.
    pub level: Option<LogLevel>,
    /// The main content or message of the log entry.
    pub message: String,
    /// Additional extracted fields as key-value pairs.
    pub fields: HashMap<String, Value>,
}

impl LogEntry {
    /// Creates a new `LogEntry` with the given message.
    pub fn new(message: String) -> Self {
        Self {
            timestamp: None,
            service: None,
            level: None,
            message,
            fields: HashMap::new(),
        }
    }
}
