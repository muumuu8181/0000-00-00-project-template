use rand::Rng;
use std::time::Duration;

/// Applies jitter to the given duration.
///
/// This implements the "Full Jitter" strategy, where the resulting duration
/// is a random value between 0 and the provided duration.
///
/// Ref: https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/
pub fn apply_full_jitter(duration: Duration) -> Duration {
    let nanos = duration.as_nanos();

    if nanos == 0 {
        return duration;
    }

    let mut rng = rand::thread_rng();
    // Generate a random u128 between 0 and nanos (exclusive of nanos+1)
    // rand usually supports u128 ranges.
    // However, Duration::as_nanos() returns u128, but Duration::from_nanos() takes u64.
    // If the duration exceeds u64 nanos, we should probably cap it at u64::MAX or handle it.
    // Standard Duration can hold more than u64 nanos (seconds + nanos).

    // Simplification: We scale the duration by a random float factor [0.0, 1.0).
    let factor = rng.gen_range(0.0..1.0);

    // Multiply by factor. Use f64 for precision.
    // Note: Duration::mul_f64 is experimental/unstable in some older Rust versions,
    // but usually available in recent ones. Let's check or implement manually.
    // Duration::mul_f64 is stable since 1.38.0.

    duration.mul_f64(factor)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_jitter_range() {
        let base = Duration::from_secs(10);
        for _ in 0..100 {
            let jittered = apply_full_jitter(base);
            assert!(jittered >= Duration::ZERO);
            assert!(jittered <= base);
        }
    }

    #[test]
    fn test_jitter_zero() {
        let base = Duration::ZERO;
        let jittered = apply_full_jitter(base);
        assert_eq!(jittered, Duration::ZERO);
    }
}
