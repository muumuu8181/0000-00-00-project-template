pub mod error;
pub mod models;
pub mod parsers;
pub mod filter;
pub mod stats;

use crate::error::LogParserError;
use crate::models::LogEntry;
use crate::parsers::apache::{parse_apache_combined, parse_apache_common};
use crate::parsers::json::parse_json;
use crate::parsers::syslog::parse_syslog_bsd;
use crate::parsers::custom::CustomLogParser;
use std::io::{BufRead, BufReader, Read};

pub enum LogFormat {
    ApacheCommon,
    ApacheCombined,
    SyslogBSD,
    Json,
    Custom(CustomLogParser),
    Auto,
}

pub struct LogProcessor {
    format: LogFormat,
    filter: Option<filter::LogFilter>,
    pub stats: stats::LogStats,
}

impl LogProcessor {
    pub fn new(format: LogFormat) -> Self {
        Self {
            format,
            filter: None,
            stats: stats::LogStats::new(),
        }
    }

    pub fn set_filter(&mut self, filter: filter::LogFilter) {
        self.filter = Some(filter);
    }

    pub fn get_stats(&self) -> &stats::LogStats {
        &self.stats
    }

    /// Process all lines from reader and return a vector of matched entries.
    /// Updates stats internally.
    pub fn process<R: Read>(&mut self, reader: R) -> Result<Vec<LogEntry>, LogParserError> {
        let reader = BufReader::new(reader);
        let mut entries = Vec::new();

        for line in reader.lines() {
            let line = line?;
            if line.trim().is_empty() { continue; }

            match self.parse_line(&line) {
                Ok(entry) => {
                    if let Some(filter) = &self.filter {
                        if !filter.matches(&entry) {
                            continue;
                        }
                    }
                    self.stats.add_entry(&entry);
                    entries.push(entry);
                }
                Err(_e) => {
                    // Optionally log error
                    // eprintln!("Failed to parse line: {} - Error: {}", line, e);
                }
            }
        }
        Ok(entries)
    }

    /// Process lines and call a callback for each matched entry.
    /// Useful for streaming large files without loading everything into memory.
    pub fn process_stream<R: Read, F>(&mut self, reader: R, mut callback: F) -> Result<(), LogParserError>
    where F: FnMut(&LogEntry) {
         let reader = BufReader::new(reader);
         for line in reader.lines() {
            let line = line?;
            if line.trim().is_empty() { continue; }

            if let Ok(entry) = self.parse_line(&line) {
                 if let Some(filter) = &self.filter {
                        if !filter.matches(&entry) {
                            continue;
                        }
                }
                self.stats.add_entry(&entry);
                callback(&entry);
            }
         }
         Ok(())
    }

    fn parse_line(&self, line: &str) -> Result<LogEntry, LogParserError> {
        match &self.format {
            LogFormat::ApacheCommon => {
                parse_apache_common(line).map(|(_, e)| e).map_err(|e| LogParserError::Parse(e.to_string()))
            }
            LogFormat::ApacheCombined => {
                 parse_apache_combined(line).map(|(_, e)| e).map_err(|e| LogParserError::Parse(e.to_string()))
            }
            LogFormat::SyslogBSD => {
                 parse_syslog_bsd(line).map(|(_, e)| e).map_err(|e| LogParserError::Parse(e.to_string()))
            }
            LogFormat::Json => {
                 parse_json(line).map(|(_, e)| e).map_err(|e| LogParserError::Parse(e.to_string()))
            }
            LogFormat::Custom(parser) => {
                parser.parse(line).map_err(LogParserError::Parse)
            }
            LogFormat::Auto => {
                // Try JSON first (most distinctive usually, starts with {)
                if line.trim_start().starts_with('{') {
                     if let Ok((_, e)) = parse_json(line) { return Ok(e); }
                }

                // Try Syslog (starts with <PRI> or Month)
                if line.starts_with('<') || self.is_syslog_date(line) {
                    if let Ok((_, e)) = parse_syslog_bsd(line) { return Ok(e); }
                }

                // Try Combined (superset of Common)
                if let Ok((_, e)) = parse_apache_combined(line) { return Ok(e); }
                // Try Common
                if let Ok((_, e)) = parse_apache_common(line) { return Ok(e); }

                Err(LogParserError::UnknownFormat)
            }
        }
    }

    fn is_syslog_date(&self, line: &str) -> bool {
        // Simple heuristic: starts with Month (3 chars)
        let months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        if line.len() < 3 { return false; }
        months.contains(&&line[0..3])
    }
}
