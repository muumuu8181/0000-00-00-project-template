use cli_progress_rust::eta::calculate_eta;
use std::time::{Duration, Instant};

#[test]
fn test_eta_calculation() {
    let start = Instant::now() - Duration::from_secs(10);
    // 10 seconds elapsed, 50 items processed. Rate = 5 items/sec.
    // Total 100 items. Remaining 50 items.
    // ETA = 50 / 5 = 10 seconds.
    let eta = calculate_eta(start, 50, 100);
    assert!(eta.as_secs() >= 9 && eta.as_secs() <= 11);
}

#[test]
fn test_eta_zero_progress() {
    let start = Instant::now();
    let eta = calculate_eta(start, 0, 100);
    assert_eq!(eta.as_secs(), 0);
}

#[test]
fn test_eta_finished() {
    let start = Instant::now() - Duration::from_secs(10);
    let eta = calculate_eta(start, 100, 100);
    assert_eq!(eta.as_secs(), 0);
}
