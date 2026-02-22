use crate::config::RetryConfig;
use crate::jitter::apply_full_jitter;
use std::thread;

/// Retries a synchronous operation based on the provided configuration.
///
/// # Arguments
///
/// * `config` - The retry configuration.
/// * `operation` - The operation to perform. It should return a `Result`.
/// * `predicate` - A function that takes a reference to the error and returns `true` if the operation should be retried.
///
/// # Returns
///
/// The result of the operation.
pub fn retry_sync<F, T, E>(
    config: &RetryConfig,
    mut operation: F,
    predicate: impl Fn(&E) -> bool,
) -> Result<T, E>
where
    F: FnMut() -> Result<T, E>,
{
    let mut attempt = 1;
    loop {
        match operation() {
            Ok(value) => return Ok(value),
            Err(error) => {
                if attempt > config.max_retries {
                    return Err(error);
                }

                if !predicate(&error) {
                    return Err(error);
                }

                let mut delay = config.backoff.get_delay(attempt);
                if config.jitter {
                    delay = apply_full_jitter(delay);
                }

                thread::sleep(delay);
                attempt += 1;
            }
        }
    }
}

/// A simplified version of `retry_sync` that retries on any error.
pub fn retry_sync_all_errors<F, T, E>(config: &RetryConfig, operation: F) -> Result<T, E>
where
    F: FnMut() -> Result<T, E>,
{
    retry_sync(config, operation, |_| true)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::RetryConfigBuilder;
    use std::sync::{Arc, Mutex};

    #[test]
    fn test_retry_success() {
        let config = RetryConfigBuilder::new().max_retries(3).build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result = retry_sync_all_errors(&config, move || {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            if *c < 3 {
                Err("error")
            } else {
                Ok("success")
            }
        });

        assert_eq!(result, Ok("success"));
        assert_eq!(*counter.lock().unwrap(), 3);
    }

    #[test]
    fn test_retry_failure() {
        let config = RetryConfigBuilder::new().max_retries(2).build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result: Result<&str, &str> = retry_sync_all_errors(&config, move || {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            Err("error")
        });

        assert_eq!(result, Err("error"));
        // initial attempt + 2 retries = 3 total attempts
        assert_eq!(*counter.lock().unwrap(), 3);
    }

    #[test]
    fn test_retry_predicate() {
        let config = RetryConfigBuilder::new().max_retries(3).build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result: Result<(), &str> = retry_sync(
            &config,
            move || {
                let mut c = counter_clone.lock().unwrap();
                *c += 1;
                Err("fatal")
            },
            |e| *e != "fatal",
        ); // Don't retry on "fatal"

        assert_eq!(result, Err("fatal"));
        assert_eq!(*counter.lock().unwrap(), 1); // Should not retry
    }
}
