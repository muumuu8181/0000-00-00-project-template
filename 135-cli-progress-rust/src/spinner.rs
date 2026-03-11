use std::time::Duration;

/// Represents a spinner animation.
#[derive(Debug, Clone)]
pub struct Spinner {
    /// The sequence of frames for the spinner.
    pub frames: Vec<&'static str>,
    /// The duration between frame updates.
    pub interval: Duration,
}

impl Spinner {
    /// Creates a new `Spinner` with the given frames and interval.
    pub fn new(frames: Vec<&'static str>, interval: Duration) -> Self {
        Self { frames, interval }
    }

    /// Returns a standard dot spinner.
    pub fn dots() -> Self {
        Self::new(
            vec!["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
            Duration::from_millis(80),
        )
    }

    /// Returns a line spinner.
    pub fn lines() -> Self {
        Self::new(vec!["-", "\\", "|", "/"], Duration::from_millis(100))
    }
}
