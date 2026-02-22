use crate::backoff::BackoffStrategy;
use std::time::Duration;

/// Configuration for the retry logic.
#[derive(Debug, Clone)]
pub struct RetryConfig {
    /// Maximum number of retries.
    pub max_retries: u32,
    /// The backoff strategy to use.
    pub backoff: BackoffStrategy,
    /// Whether to apply jitter to the delay.
    pub jitter: bool,
}

impl Default for RetryConfig {
    fn default() -> Self {
        Self {
            max_retries: 3,
            backoff: BackoffStrategy::Constant {
                delay: Duration::from_secs(1),
            },
            jitter: false,
        }
    }
}

/// Builder for `RetryConfig`.
pub struct RetryConfigBuilder {
    config: RetryConfig,
}

impl RetryConfigBuilder {
    /// Creates a new builder with default settings.
    pub fn new() -> Self {
        Self {
            config: RetryConfig::default(),
        }
    }

    /// Sets the maximum number of retries.
    pub fn max_retries(mut self, max_retries: u32) -> Self {
        self.config.max_retries = max_retries;
        self
    }

    /// Sets the backoff strategy.
    pub fn backoff(mut self, backoff: BackoffStrategy) -> Self {
        self.config.backoff = backoff;
        self
    }

    /// Sets a constant backoff strategy with the given delay.
    pub fn constant_backoff(mut self, delay: Duration) -> Self {
        self.config.backoff = BackoffStrategy::Constant { delay };
        self
    }

    /// Sets an exponential backoff strategy.
    pub fn exponential_backoff(
        mut self,
        base_delay: Duration,
        max_delay: Option<Duration>,
        factor: u32,
    ) -> Self {
        self.config.backoff = BackoffStrategy::Exponential {
            base_delay,
            max_delay,
            factor,
        };
        self
    }

    /// Enables or disables jitter.
    pub fn jitter(mut self, enable: bool) -> Self {
        self.config.jitter = enable;
        self
    }

    /// Builds the `RetryConfig`.
    pub fn build(self) -> RetryConfig {
        self.config
    }
}

impl Default for RetryConfigBuilder {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_builder_defaults() {
        let config = RetryConfigBuilder::new().build();
        assert_eq!(config.max_retries, 3);
        match config.backoff {
            BackoffStrategy::Constant { delay } => assert_eq!(delay, Duration::from_secs(1)),
            _ => panic!("Expected constant backoff by default"),
        }
        assert!(!config.jitter);
    }

    #[test]
    fn test_builder_custom() {
        let config = RetryConfigBuilder::new()
            .max_retries(5)
            .exponential_backoff(Duration::from_millis(100), None, 2)
            .jitter(true)
            .build();

        assert_eq!(config.max_retries, 5);
        match config.backoff {
            BackoffStrategy::Exponential { base_delay, .. } => {
                assert_eq!(base_delay, Duration::from_millis(100));
            }
            _ => panic!("Expected exponential backoff"),
        }
        assert!(config.jitter);
    }
}
