use chrono::{Datelike, Duration, Months, NaiveDateTime};
use lazy_static::lazy_static;
use regex::Regex;

lazy_static! {
    static ref RE_NEXT_DAY: Regex =
        Regex::new(r"(?i)^next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$")
            .unwrap();
    static ref RE_LAST_DAY: Regex =
        Regex::new(r"(?i)^last\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$")
            .unwrap();
    static ref RE_IN_DURATION: Regex =
        Regex::new(r"(?i)^in\s+(\d+)\s+(day|week|month|year)s?$").unwrap();
    static ref RE_AGO_DURATION: Regex =
        Regex::new(r"(?i)^(\d+)\s+(day|week|month|year)s?\s+ago$").unwrap();
}

pub fn parse_natural(input: &str, base: NaiveDateTime) -> Option<NaiveDateTime> {
    let input_lower = input.trim().to_lowercase();

    match input_lower.as_str() {
        "now" => return Some(base),
        "today" => return Some(base.date().and_hms_opt(0, 0, 0).unwrap()),
        "tomorrow" => {
            return Some(
                (base + Duration::days(1))
                    .date()
                    .and_hms_opt(0, 0, 0)
                    .unwrap(),
            )
        }
        "yesterday" => {
            return Some(
                (base - Duration::days(1))
                    .date()
                    .and_hms_opt(0, 0, 0)
                    .unwrap(),
            )
        }
        _ => {}
    }

    if let Some(captures) = RE_NEXT_DAY.captures(&input_lower) {
        let target_dow = parse_dow(&captures[1])?;
        let current_dow = base.weekday();
        let mut days_to_add =
            target_dow.num_days_from_monday() as i64 - current_dow.num_days_from_monday() as i64;
        if days_to_add <= 0 {
            days_to_add += 7;
        }
        return Some(
            (base + Duration::days(days_to_add))
                .date()
                .and_hms_opt(0, 0, 0)
                .unwrap(),
        );
    }

    if let Some(captures) = RE_LAST_DAY.captures(&input_lower) {
        let target_dow = parse_dow(&captures[1])?;
        let current_dow = base.weekday();
        let mut days_to_sub =
            current_dow.num_days_from_monday() as i64 - target_dow.num_days_from_monday() as i64;
        if days_to_sub <= 0 {
            days_to_sub += 7;
        }
        return Some(
            (base - Duration::days(days_to_sub))
                .date()
                .and_hms_opt(0, 0, 0)
                .unwrap(),
        );
    }

    if let Some(captures) = RE_IN_DURATION.captures(&input_lower) {
        let amount: i64 = captures[1].parse().ok()?;
        let unit = &captures[2];
        return add_duration(base, amount, unit);
    }

    if let Some(captures) = RE_AGO_DURATION.captures(&input_lower) {
        let amount: i64 = captures[1].parse().ok()?;
        let unit = &captures[2];
        // For 'ago', we subtract, so we negate amount if using add_duration logic that handles positive/negative
        // But add_duration logic handles years/months logic.
        return add_duration(base, -amount, unit);
    }

    None
}

fn parse_dow(dow_str: &str) -> Option<chrono::Weekday> {
    match dow_str {
        "monday" => Some(chrono::Weekday::Mon),
        "tuesday" => Some(chrono::Weekday::Tue),
        "wednesday" => Some(chrono::Weekday::Wed),
        "thursday" => Some(chrono::Weekday::Thu),
        "friday" => Some(chrono::Weekday::Fri),
        "saturday" => Some(chrono::Weekday::Sat),
        "sunday" => Some(chrono::Weekday::Sun),
        _ => None,
    }
}

fn add_duration(base: NaiveDateTime, amount: i64, unit: &str) -> Option<NaiveDateTime> {
    match unit {
        "day" => base.checked_add_signed(Duration::days(amount)),
        "week" => base.checked_add_signed(Duration::weeks(amount)),
        "month" => {
            let months = Months::new(amount.unsigned_abs() as u32);
            if amount >= 0 {
                base.checked_add_months(months)
            } else {
                base.checked_sub_months(months)
            }
        }
        "year" => {
            let months = Months::new((amount.unsigned_abs() * 12) as u32);
            if amount >= 0 {
                base.checked_add_months(months)
            } else {
                base.checked_sub_months(months)
            }
        }
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::NaiveDate;

    fn get_base() -> NaiveDateTime {
        NaiveDate::from_ymd_opt(2023, 10, 25)
            .unwrap()
            .and_hms_opt(12, 0, 0)
            .unwrap() // Wednesday
    }

    #[test]
    fn test_tomorrow() {
        let base = get_base();
        let res = parse_natural("tomorrow", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 26).unwrap());
    }

    #[test]
    fn test_yesterday() {
        let base = get_base();
        let res = parse_natural("yesterday", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 24).unwrap());
    }

    #[test]
    fn test_next_friday() {
        let base = get_base(); // Wed 2023-10-25
        let res = parse_natural("next Friday", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 27).unwrap());
    }

    #[test]
    fn test_next_monday() {
        let base = get_base(); // Wed 2023-10-25
        let res = parse_natural("next Monday", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 30).unwrap());
    }

    #[test]
    fn test_last_monday() {
        let base = get_base(); // Wed 2023-10-25
        let res = parse_natural("last Monday", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 23).unwrap());
    }

    #[test]
    fn test_in_3_days() {
        let base = get_base();
        let res = parse_natural("in 3 days", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 28).unwrap());
        assert_eq!(res.time(), base.time());
    }

    #[test]
    fn test_2_weeks_ago() {
        let base = get_base(); // 2023-10-25
        let res = parse_natural("2 weeks ago", base).unwrap();
        assert_eq!(res.date(), NaiveDate::from_ymd_opt(2023, 10, 11).unwrap());
    }
}
