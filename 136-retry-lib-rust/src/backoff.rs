use std::time::Duration;

/// Defines the backoff strategy to be used.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BackoffStrategy {
    /// A constant delay between retries.
    Constant { delay: Duration },
    /// Exponential backoff with a base delay and a factor.
    /// Formula: `base_delay * factor ^ (attempt - 1)`
    Exponential {
        base_delay: Duration,
        max_delay: Option<Duration>,
        factor: u32,
    },
}

impl BackoffStrategy {
    /// Calculates the delay for a specific attempt number (1-based).
    pub fn get_delay(&self, attempt: u32) -> Duration {
        match self {
            BackoffStrategy::Constant { delay } => *delay,
            BackoffStrategy::Exponential {
                base_delay,
                max_delay,
                factor,
            } => {
                if attempt <= 1 {
                    return *base_delay;
                }

                let exponent = attempt.saturating_sub(1);
                let mut current_delay = *base_delay;

                for _ in 0..exponent {
                    // Check if we exceed max_delay before multiplying to avoid unnecessary large numbers
                    if let Some(max) = max_delay {
                        if current_delay >= *max {
                            return *max;
                        }
                    }

                    match current_delay.checked_mul(*factor) {
                        Some(d) => {
                            current_delay = d;
                        }
                        None => {
                            // Overflowed, cap at max_delay or Duration::MAX
                            return max_delay.unwrap_or(Duration::MAX);
                        }
                    }
                }

                if let Some(max) = max_delay {
                    if current_delay > *max {
                        return *max;
                    }
                }

                current_delay
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_constant_backoff() {
        let strategy = BackoffStrategy::Constant {
            delay: Duration::from_secs(1),
        };
        assert_eq!(strategy.get_delay(1), Duration::from_secs(1));
        assert_eq!(strategy.get_delay(2), Duration::from_secs(1));
        assert_eq!(strategy.get_delay(10), Duration::from_secs(1));
    }

    #[test]
    fn test_exponential_backoff() {
        let strategy = BackoffStrategy::Exponential {
            base_delay: Duration::from_secs(1),
            max_delay: None,
            factor: 2,
        };
        // attempt 1: 1 * 2^0 = 1
        assert_eq!(strategy.get_delay(1), Duration::from_secs(1));
        // attempt 2: 1 * 2^1 = 2
        assert_eq!(strategy.get_delay(2), Duration::from_secs(2));
        // attempt 3: 1 * 2^2 = 4
        assert_eq!(strategy.get_delay(3), Duration::from_secs(4));
    }

    #[test]
    fn test_exponential_backoff_with_max() {
        let strategy = BackoffStrategy::Exponential {
            base_delay: Duration::from_secs(1),
            max_delay: Some(Duration::from_secs(3)),
            factor: 2,
        };
        assert_eq!(strategy.get_delay(1), Duration::from_secs(1));
        assert_eq!(strategy.get_delay(2), Duration::from_secs(2));
        assert_eq!(strategy.get_delay(3), Duration::from_secs(3)); // Capped at 3
        assert_eq!(strategy.get_delay(4), Duration::from_secs(3));
    }

    #[test]
    fn test_exponential_backoff_overflow() {
        let strategy = BackoffStrategy::Exponential {
            base_delay: Duration::from_secs(1),
            max_delay: Some(Duration::from_secs(10)),
            factor: 10,
        };
        // This would overflow u64 nanos quickly without checks
        assert_eq!(strategy.get_delay(100), Duration::from_secs(10));
    }
}
