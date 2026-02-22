use std::time::Instant;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum State {
    /// Normal operation. Requests pass through.
    /// Internal value is the current failure count.
    Closed(u32),
    /// Circuit is open. Requests fail immediately until timeout.
    /// Internal value is the time when the circuit opened.
    Open(Instant),
    /// Provisional state. Allows limited requests to verify stability.
    /// First value: Success count.
    /// Second value: In-flight requests (probes).
    HalfOpen(u32, u32),
}

impl Default for State {
    fn default() -> Self {
        State::Closed(0)
    }
}
