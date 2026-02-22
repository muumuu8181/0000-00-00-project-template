use colored::*;
use crate::analyzer::AnalysisResult;
use crate::HexConfig;

/// Handles the formatting and output of hexdumps and analysis results.
pub struct Formatter {
    config: HexConfig,
}

impl Formatter {
    /// Creates a new Formatter with the given configuration.
    ///
    /// # Arguments
    ///
    /// * `config` - A `HexConfig` struct controlling the output style (color, ASCII, offsets).
    pub fn new(config: HexConfig) -> Self {
        Self { config }
    }

    /// Prints a standard hex dump of the data.
    pub fn print_hexdump(&self, data: &[u8]) {
        if data.is_empty() {
            println!("{}", "Empty file".yellow());
            return;
        }

        let chunk_size = 16;
        for (i, chunk) in data.chunks(chunk_size).enumerate() {
            let offset = i * chunk_size;

            if self.config.show_offset {
                let offset_str = format!("{:08x}", offset);
                if self.config.color {
                    print!("{}: ", offset_str.cyan());
                } else {
                    print!("{}: ", offset_str);
                }
            }

            // Hex part
            for byte in chunk {
                let s = format!("{:02x} ", byte);
                if self.config.color {
                    match *byte {
                        0 => print!("{}", s.dimmed()),
                        32..=126 => print!("{}", s.green()),
                        _ => print!("{}", s.white()),
                    }
                } else {
                    print!("{}", s);
                }
            }

            // Padding for the last line if shorter than chunk_size
            if chunk.len() < chunk_size {
                for _ in 0..(chunk_size - chunk.len()) {
                    print!("   ");
                }
            }

            // ASCII part
            if self.config.show_ascii {
                print!(" |");
                for byte in chunk {
                    let c = *byte as char;
                    if self.config.color {
                        match *byte {
                            32..=126 => print!("{}", c.to_string().green()),
                            _ => print!("{}", ".".dimmed()),
                        }
                    } else if (32..=126).contains(byte) {
                        print!("{}", c);
                    } else {
                        print!(".");
                    }
                }
                print!("|");
            }

            println!();
        }
    }

    /// Prints analysis results including entropy and histogram.
    pub fn print_analysis(&self, result: &AnalysisResult, file_type: Option<&str>) {
        println!("{:<20} {}", "File Type:".bold(), file_type.unwrap_or("Unknown").cyan());
        println!("{:<20} {:.4} / 8.0000", "Shannon Entropy:".bold(), result.entropy);

        // Visualize Entropy
        let entropy_percent = (result.entropy / 8.0) * 100.0;
        let bar_len = 50;
        let fill_len = (entropy_percent / 100.0 * bar_len as f64) as usize;
        let empty_len = bar_len - fill_len;

        let bar = format!("{}{}", "=".repeat(fill_len), " ".repeat(empty_len));
        let color_bar = if result.entropy > 7.5 {
            bar.red() // High entropy -> likely encrypted/compressed
        } else if result.entropy < 3.0 {
            bar.green() // Low entropy -> likely text/structured
        } else {
            bar.yellow()
        };

        println!("[{}] {:.1}%", color_bar, entropy_percent);
        println!("{:<20} {} bytes", "Total Size:".bold(), result.total_bytes);

        println!("\n{}", "Byte Frequency Histogram (Top 10):".bold().underline());

        // Sort histogram to find top bytes
        let mut freq: Vec<(u8, u64)> = result.histogram
            .iter()
            .enumerate()
            .map(|(i, &count)| (i as u8, count))
            .filter(|&(_, count)| count > 0)
            .collect();

        freq.sort_by(|a, b| b.1.cmp(&a.1)); // Sort descending by count

        let max_count = freq.first().map(|&(_, c)| c).unwrap_or(0);
        let limit = 10.min(freq.len());

        for (byte, count) in freq.iter().take(limit) {
            let byte_hex = format!("0x{:02X}", byte);
            let byte_char = if (32..=126).contains(byte) {
                format!("'{}'", *byte as char)
            } else {
                " . ".to_string()
            };

            let bar_len_hist = 40;
            let fill_len_hist = if max_count > 0 {
                ((*count as f64 / max_count as f64) * bar_len_hist as f64) as usize
            } else {
                0
            };

            println!(
                "{:<6} {:<5} {:>8} |{}",
                byte_hex.cyan(),
                byte_char.yellow(),
                count,
                "#".repeat(fill_len_hist).blue()
            );
        }

        if freq.len() > 10 {
            println!("... and {} more byte values.", freq.len() - 10);
        }
    }
}
