use std::time::Duration;

#[derive(Debug, Clone, Copy)]
pub struct Config {
    /// Number of failures before opening the circuit
    pub failure_threshold: u32,
    /// Number of successes before closing the circuit (from Half-Open)
    pub success_threshold: u32,
    /// Duration to wait before attempting to reset (Open -> Half-Open)
    pub reset_timeout: Duration,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            failure_threshold: 5,
            success_threshold: 1,
            reset_timeout: Duration::from_secs(10),
        }
    }
}
