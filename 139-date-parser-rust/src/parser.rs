use crate::error::DateParserError;
use chrono::{DateTime, FixedOffset, NaiveDate, NaiveDateTime};

/// List of supported date formats for `strftime`.
const DATE_FORMATS: &[&str] = &[
    // ISO 8601 / RFC 3339
    "%Y-%m-%dT%H:%M:%S%.f%z",
    "%Y-%m-%dT%H:%M:%S%z",
    "%Y-%m-%dT%H:%M%z",
    "%Y-%m-%d %H:%M:%S%.f%z",
    "%Y-%m-%d %H:%M:%S%z",
    "%Y-%m-%d %H:%M%z",
    // UTC 'Z' variants
    "%Y-%m-%dT%H:%M:%S%.fZ",
    "%Y-%m-%dT%H:%M:%SZ",
    "%Y-%m-%dT%H:%MZ",
    "%Y-%m-%d %H:%M:%S%.fZ",
    "%Y-%m-%d %H:%M:%SZ",
    "%Y-%m-%d %H:%MZ",
    // Naive ISO-like
    "%Y-%m-%dT%H:%M:%S%.f",
    "%Y-%m-%dT%H:%M:%S",
    "%Y-%m-%dT%H:%M",
    "%Y-%m-%d %H:%M:%S%.f",
    "%Y-%m-%d %H:%M:%S",
    "%Y-%m-%d %H:%M",
    "%Y-%m-%d",
    // Common separators (/, .)
    "%Y/%m/%d %H:%M:%S",
    "%Y/%m/%d %H:%M",
    "%Y/%m/%d",
    "%Y.%m.%d %H:%M:%S",
    "%Y.%m.%d %H:%M",
    "%Y.%m.%d",
    // US Formats (Month-Day-Year)
    "%m/%d/%Y %H:%M:%S",
    "%m/%d/%Y %H:%M",
    "%m/%d/%Y",
    "%m-%d-%Y %H:%M:%S",
    "%m-%d-%Y %H:%M",
    "%m-%d-%Y",
    "%m.%d.%Y %H:%M:%S",
    "%m.%d.%Y %H:%M",
    "%m.%d.%Y",
    // EU Formats (Day-Month-Year)
    "%d/%m/%Y %H:%M:%S",
    "%d/%m/%Y %H:%M",
    "%d/%m/%Y",
    "%d-%m-%Y %H:%M:%S",
    "%d-%m-%Y %H:%M",
    "%d-%m-%Y",
    "%d.%m.%Y %H:%M:%S",
    "%d.%m.%Y %H:%M",
    "%d.%m.%Y",
    // Textual Month Formats (e.g., "Jan 01, 2023")
    "%B %d, %Y %H:%M:%S",
    "%B %d, %Y %H:%M",
    "%B %d, %Y",
    "%b %d, %Y %H:%M:%S",
    "%b %d, %Y %H:%M",
    "%b %d, %Y",
    "%d %B %Y %H:%M:%S",
    "%d %B %Y %H:%M",
    "%d %B %Y",
    "%d %b %Y %H:%M:%S",
    "%d %b %Y %H:%M",
    "%d %b %Y",
    // With Day Name (e.g., "Mon, Jan 01, 2023")
    "%a, %d %b %Y %H:%M:%S %z", // RFC 2822
    "%a, %d %b %Y %H:%M:%S",
    "%a %d %b %Y %H:%M:%S %z",
    "%a %d %b %Y %H:%M:%S",
    "%A, %B %d, %Y",
    "%A, %d %B %Y",
    // Compact formats
    "%Y%m%d%H%M%S",
    "%Y%m%d",
];

#[derive(Debug, PartialEq)]
pub enum ParsedDate {
    WithTz(DateTime<FixedOffset>),
    Naive(NaiveDateTime),
}

/// Tries to parse a date string using a list of standard formats.
pub fn parse_standard(input: &str) -> Result<ParsedDate, DateParserError> {
    // Trim input
    let input = input.trim();

    // Try RFC3339 directly (handles Z and offsets robustly)
    if let Ok(dt) = DateTime::parse_from_rfc3339(input) {
        return Ok(ParsedDate::WithTz(dt));
    }

    // Iterate through formats
    for &format in DATE_FORMATS {
        // Try parsing with timezone first
        if let Ok(dt) = DateTime::parse_from_str(input, format) {
            return Ok(ParsedDate::WithTz(dt));
        }

        // Try parsing as NaiveDateTime
        if let Ok(dt) = NaiveDateTime::parse_from_str(input, format) {
            return Ok(ParsedDate::Naive(dt));
        }

        // Try parsing as NaiveDate (defaults to 00:00:00)
        if let Ok(d) = NaiveDate::parse_from_str(input, format) {
            return Ok(ParsedDate::Naive(d.and_hms_opt(0, 0, 0).unwrap()));
        }
    }

    Err(DateParserError::ParseError(
        "No matching format found".to_string(),
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_iso8601() {
        let input = "2023-10-25T14:30:00";
        let res = parse_standard(input).unwrap();
        match res {
            ParsedDate::Naive(dt) => assert_eq!(dt.to_string(), "2023-10-25 14:30:00"),
            _ => panic!("Expected NaiveDateTime"),
        }
    }

    #[test]
    fn test_iso8601_with_tz() {
        let input = "2023-10-25T14:30:00+02:00";
        let res = parse_standard(input).unwrap();
        match res {
            ParsedDate::WithTz(dt) => {
                assert_eq!(dt.to_string(), "2023-10-25 14:30:00 +02:00");
            }
            _ => panic!("Expected DateTime<FixedOffset>"),
        }
    }

    #[test]
    fn test_date_only() {
        let input = "2023-10-25";
        let res = parse_standard(input).unwrap();
        match res {
            ParsedDate::Naive(dt) => assert_eq!(dt.to_string(), "2023-10-25 00:00:00"),
            _ => panic!("Expected NaiveDateTime"),
        }
    }

    #[test]
    fn test_us_format() {
        let input = "10/25/2023";
        let res = parse_standard(input).unwrap();
        match res {
            ParsedDate::Naive(dt) => assert_eq!(dt.to_string(), "2023-10-25 00:00:00"),
            _ => panic!("Expected NaiveDateTime"),
        }
    }
}
