use crate::config::RetryConfig;
use crate::jitter::apply_full_jitter;
use std::future::Future;
use tokio::time::sleep;

/// Retries an asynchronous operation based on the provided configuration.
///
/// # Arguments
///
/// * `config` - The retry configuration.
/// * `operation` - The operation to perform. It should return a `Future` that resolves to a `Result`.
/// * `predicate` - A function that takes a reference to the error and returns `true` if the operation should be retried.
///
/// # Returns
///
/// The result of the operation.
pub async fn retry<F, Fut, T, E>(
    config: &RetryConfig,
    mut operation: F,
    predicate: impl Fn(&E) -> bool,
) -> Result<T, E>
where
    F: FnMut() -> Fut,
    Fut: Future<Output = Result<T, E>>,
{
    let mut attempt = 1;
    loop {
        match operation().await {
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

                sleep(delay).await;
                attempt += 1;
            }
        }
    }
}

/// A simplified version of `retry` that retries on any error.
pub async fn retry_all_errors<F, Fut, T, E>(config: &RetryConfig, operation: F) -> Result<T, E>
where
    F: FnMut() -> Fut,
    Fut: Future<Output = Result<T, E>>,
{
    retry(config, operation, |_| true).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::RetryConfigBuilder;
    use std::sync::{Arc, Mutex};
    use std::time::Duration;

    #[tokio::test]
    async fn test_retry_success() {
        let config = RetryConfigBuilder::new().max_retries(3).build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result = retry_all_errors(&config, || async {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            if *c < 3 {
                Err("error")
            } else {
                Ok("success")
            }
        })
        .await;

        assert_eq!(result, Ok("success"));
        assert_eq!(*counter.lock().unwrap(), 3);
    }

    #[tokio::test]
    async fn test_retry_failure() {
        let config = RetryConfigBuilder::new()
            .max_retries(2)
            .constant_backoff(Duration::from_millis(1))
            .build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result: Result<&str, &str> = retry_all_errors(&config, || async {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            Err("error")
        })
        .await;

        assert_eq!(result, Err("error"));
        assert_eq!(*counter.lock().unwrap(), 3);
    }

    #[tokio::test]
    async fn test_retry_predicate() {
        let config = RetryConfigBuilder::new().max_retries(3).build();
        let counter = Arc::new(Mutex::new(0));
        let counter_clone = counter.clone();

        let result: Result<(), &str> = retry(
            &config,
            || async {
                let mut c = counter_clone.lock().unwrap();
                *c += 1;
                Err("fatal")
            },
            |e| *e != "fatal",
        )
        .await;

        assert_eq!(result, Err("fatal"));
        assert_eq!(*counter.lock().unwrap(), 1);
    }
}
