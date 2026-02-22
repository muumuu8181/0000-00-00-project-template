pub mod error;
pub mod natural;
pub mod parser;

use chrono::{DateTime, TimeZone, Utc};
use chrono_tz::Tz;
pub use error::DateParserError;
use parser::ParsedDate;

/// Parses a date string into a DateTime<Tz>.
///
/// # Arguments
///
/// * `input` - The date string to parse.
/// * `timezone` - Optional timezone string (e.g., "America/New_York").
///   If None, defaults to UTC.
///
/// # Returns
///
/// * `Result<DateTime<Tz>, DateParserError>` - The parsed date converted to the target timezone.
pub fn parse_date(input: &str, timezone: Option<&str>) -> Result<DateTime<Tz>, DateParserError> {
    // Determine target timezone
    let target_tz: Tz = match timezone {
        Some(tz_str) => tz_str
            .parse()
            .map_err(|_| DateParserError::TimezoneError(tz_str.to_string()))?,
        None => chrono_tz::UTC,
    };

    // Try standard formats
    if let Ok(parsed) = parser::parse_standard(input) {
        match parsed {
            ParsedDate::WithTz(dt_fixed) => {
                return Ok(dt_fixed.with_timezone(&target_tz));
            }
            ParsedDate::Naive(dt_naive) => {
                // Assume naive date is in the target timezone
                return target_tz
                    .from_local_datetime(&dt_naive)
                    .single()
                    .ok_or_else(|| {
                        DateParserError::ParseError("Ambiguous or invalid local time".to_string())
                    });
            }
        }
    }

    // Try natural language
    // Base time is "now" in target timezone
    let now = Utc::now().with_timezone(&target_tz);
    let now_naive = now.naive_local();

    if let Some(dt_naive) = natural::parse_natural(input, now_naive) {
        return target_tz
            .from_local_datetime(&dt_naive)
            .single()
            .ok_or_else(|| {
                DateParserError::ParseError(
                    "Ambiguous or invalid local time from natural language".to_string(),
                )
            });
    }

    Err(DateParserError::ParseError(format!(
        "Could not parse date: {}",
        input
    )))
}
