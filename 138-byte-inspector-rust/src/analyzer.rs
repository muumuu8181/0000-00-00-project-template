/// Result of a binary file analysis.
pub struct AnalysisResult {
    /// Shannon entropy value (0.0 to 8.0).
    pub entropy: f64,
    /// Byte frequency histogram (index 0-255).
    pub histogram: [u64; 256],
    /// Total number of bytes analyzed.
    pub total_bytes: u64,
}

impl AnalysisResult {
    /// Analyzes the given byte slice and computes statistics.
    pub fn analyze(data: &[u8]) -> Self {
        let mut histogram = [0u64; 256];
        let mut total_bytes = 0u64;

        for &byte in data {
            histogram[byte as usize] += 1;
            total_bytes += 1;
        }

        let entropy = if total_bytes > 0 {
            Self::calculate_entropy(&histogram, total_bytes)
        } else {
            0.0
        };

        Self {
            entropy,
            histogram,
            total_bytes,
        }
    }

    /// Calculates Shannon entropy from a frequency histogram.
    fn calculate_entropy(histogram: &[u64; 256], total: u64) -> f64 {
        let mut entropy = 0.0;
        let total_f = total as f64;

        for &count in histogram {
            if count > 0 {
                let p = count as f64 / total_f;
                entropy -= p * p.log2();
            }
        }

        entropy
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zero_entropy() {
        // A file with all same bytes should have entropy 0.
        let data = vec![0u8; 100];
        let result = AnalysisResult::analyze(&data);
        assert_eq!(result.entropy, 0.0);
        assert_eq!(result.total_bytes, 100);
        assert_eq!(result.histogram[0], 100);
    }

    #[test]
    fn test_max_entropy() {
        // A file with perfectly uniform distribution should have max entropy (8.0).
        // Construct a sequence containing every byte value exactly once.
        let data: Vec<u8> = (0..=255).collect();
        let result = AnalysisResult::analyze(&data);
        // Shannon entropy of uniform distribution over 256 symbols is log2(256) = 8.
        assert!((result.entropy - 8.0).abs() < 1e-6);
    }
}
