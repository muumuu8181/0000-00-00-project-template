use std::time::{Duration, Instant};

/// Calculates the estimated time remaining based on the start time, current position, and total length.
///
/// # Arguments
///
/// * `start_time` - The time when the progress started.
/// * `current` - The current progress position.
/// * `total` - The total length of the progress.
///
/// # Returns
///
/// The estimated duration remaining.
pub fn calculate_eta(start_time: Instant, current: u64, total: u64) -> Duration {
    if current == 0 || total <= current {
        return Duration::from_secs(0);
    }

    let elapsed = start_time.elapsed();
    let elapsed_secs = elapsed.as_secs_f64();

    if elapsed_secs == 0.0 {
        return Duration::from_secs(0);
    }

    let rate = current as f64 / elapsed_secs;
    let remaining = total - current;
    let eta_secs = remaining as f64 / rate;

    Duration::from_secs_f64(eta_secs)
}

/// Formats a duration into a human-readable string (HH:MM:SS or MM:SS).
pub fn format_duration(duration: Duration) -> String {
    let secs = duration.as_secs();
    let hours = secs / 3600;
    let minutes = (secs % 3600) / 60;
    let seconds = secs % 60;

    if hours > 0 {
        format!("{:02}:{:02}:{:02}", hours, minutes, seconds)
    } else {
        format!("{:02}:{:02}", minutes, seconds)
    }
}
