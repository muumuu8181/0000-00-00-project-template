use std::future::Future;
use std::sync::{Arc, Mutex};
use std::time::Instant;

pub mod config;
pub mod error;
pub mod state;

pub use config::Config;
pub use error::Error;
pub use state::State;

/// A thread-safe Circuit Breaker implementation.
///
/// Wraps async function calls and tracks failures.
#[derive(Debug, Clone)]
pub struct CircuitBreaker {
    config: Config,
    state: Arc<Mutex<State>>,
}

impl CircuitBreaker {
    /// Creates a new CircuitBreaker with the given configuration.
    pub fn new(config: Config) -> Self {
        Self {
            config,
            state: Arc::new(Mutex::new(State::Closed(0))),
        }
    }

    /// Returns the current state of the circuit breaker.
    pub fn state(&self) -> State {
        *self.state.lock().unwrap()
    }

    /// Executes an async function with circuit breaker protection.
    pub async fn call<F, Fut, T, E>(&self, f: F) -> Result<T, Error<E>>
    where
        F: FnOnce() -> Fut,
        Fut: Future<Output = Result<T, E>>,
    {
        // Step 1: Check state before execution
        {
            let mut state = self.state.lock().unwrap();
            match *state {
                State::Open(opened_at) => {
                    if opened_at.elapsed() >= self.config.reset_timeout {
                        // Timeout passed, attempt reset
                        // Claim the probe immediately
                        *state = State::HalfOpen(0, 1);
                    } else {
                        // Still open and within timeout
                        return Err(Error::CircuitOpen);
                    }
                }
                State::HalfOpen(successes, in_flight) => {
                    // Limit concurrent probes in Half-Open to 1 to prevent thundering herd
                    if in_flight < 1 {
                        *state = State::HalfOpen(successes, in_flight + 1);
                    } else {
                        // Reject if a probe is already in flight
                        return Err(Error::CircuitOpen);
                    }
                }
                State::Closed(_) => {
                    // Allowed to proceed
                }
            }
        } // Lock released here

        // Step 2: Execute the function
        let result = f().await;

        // Step 3: Update state based on result
        {
            let mut state = self.state.lock().unwrap();
            match result {
                Ok(val) => {
                    match *state {
                        State::HalfOpen(successes, in_flight) => {
                            let new_in_flight = in_flight.saturating_sub(1);
                            let new_successes = successes + 1;

                            if new_successes >= self.config.success_threshold {
                                *state = State::Closed(0);
                            } else {
                                *state = State::HalfOpen(new_successes, new_in_flight);
                            }
                        }
                        State::Closed(_) => {
                            // Reset failure count on success
                            *state = State::Closed(0);
                        }
                        State::Open(_) => {
                            // If state changed to Open while we were running (e.g. another probe failed),
                            // we do nothing.
                        }
                    }
                    Ok(val)
                }
                Err(err) => {
                    match *state {
                        State::Closed(failures) => {
                            let new_failures = failures + 1;
                            if new_failures >= self.config.failure_threshold {
                                *state = State::Open(Instant::now());
                            } else {
                                *state = State::Closed(new_failures);
                            }
                        }
                        State::HalfOpen(_, _) => {
                            // Any failure in HalfOpen immediately re-opens the circuit
                            *state = State::Open(Instant::now());
                        }
                        State::Open(_) => {
                            // Keep it open, refresh timer
                            *state = State::Open(Instant::now());
                        }
                    }
                    Err(Error::Inner(err))
                }
            }
        }
    }
}
