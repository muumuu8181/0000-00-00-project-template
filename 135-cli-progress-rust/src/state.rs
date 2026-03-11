use std::time::Instant;

/// Represents the internal state of a progress bar.
#[derive(Debug, Clone)]
pub struct ProgressState {
    /// The current position of the progress bar.
    pub pos: u64,
    /// The total length of the progress bar.
    pub len: u64,
    /// The time when the progress bar started.
    pub start_time: Instant,
    /// A custom message to display alongside the progress bar.
    pub message: String,
}

impl ProgressState {
    /// Creates a new `ProgressState` with the given length.
    pub fn new(len: u64) -> Self {
        Self {
            pos: 0,
            len,
            start_time: Instant::now(),
            message: String::new(),
        }
    }

    /// Returns the fraction of completion (0.0 to 1.0).
    pub fn fraction(&self) -> f64 {
        if self.len == 0 {
            0.0
        } else {
            self.pos as f64 / self.len as f64
        }
    }
}
