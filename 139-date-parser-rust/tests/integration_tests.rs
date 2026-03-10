use chrono::{Duration, Utc};
use chrono_tz::America::New_York;
use date_parser_rust::parse_date;

#[test]
fn test_iso8601_utc() {
    let input = "2023-10-25T14:30:00Z";
    let dt = parse_date(input, Some("UTC")).unwrap();
    assert_eq!(dt.to_rfc3339(), "2023-10-25T14:30:00+00:00");
}

#[test]
fn test_iso8601_offset_to_utc() {
    let input = "2023-10-25T14:30:00+02:00";
    let dt = parse_date(input, Some("UTC")).unwrap();
    assert_eq!(dt.to_rfc3339(), "2023-10-25T12:30:00+00:00");
}

#[test]
fn test_custom_format_to_tz() {
    let input = "Oct 25, 2023 12:00:00";
    // Target timezone: America/Los_Angeles (UTC-7 or UTC-8)
    // Oct 25 is daylight saving (PDT, UTC-7)
    let dt = parse_date(input, Some("America/Los_Angeles")).unwrap();

    // Check string representation
    assert_eq!(
        dt.format("%Y-%m-%d %H:%M:%S").to_string(),
        "2023-10-25 12:00:00"
    );
    // Verify it is actually handled as PDT
    assert_eq!(dt.format("%Z").to_string(), "PDT");
}

#[test]
fn test_natural_tomorrow() {
    let dt = parse_date("tomorrow", Some("UTC")).unwrap();
    let now = Utc::now();
    // It should be roughly within 48 hours window
    assert!(dt > now - Duration::days(2));
    assert!(dt < now + Duration::days(2));
}

#[test]
fn test_natural_ago() {
    let dt = parse_date("2 days ago", Some("UTC")).unwrap();
    let now = Utc::now();
    assert!(dt < now);
}

#[test]
fn test_invalid_date() {
    let res = parse_date("invalid date string", None);
    assert!(res.is_err());
}

#[test]
fn test_invalid_timezone() {
    let res = parse_date("2023-01-01", Some("Invalid/Timezone"));
    assert!(res.is_err());
}

#[test]
fn test_leap_year() {
    let input = "2024-02-29";
    let dt = parse_date(input, Some("UTC")).unwrap();
    assert_eq!(dt.format("%Y-%m-%d").to_string(), "2024-02-29");
}

#[test]
fn test_natural_in_days_preserves_timezone() {
    // If we say "in 2 days" relative to NY time.
    let dt = parse_date("in 2 days", Some("America/New_York")).unwrap();
    assert_eq!(dt.timezone(), New_York);
}
