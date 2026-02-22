pub mod analyzer;
pub mod file_utils;
pub mod formatter;

/// Configuration options for the hexdump output format.
pub struct HexConfig {
    /// Whether to display the ASCII representation column.
    pub show_ascii: bool,
    /// Whether to display the file offset column.
    pub show_offset: bool,
    /// Whether to use colored output for syntax highlighting.
    pub color: bool,
}

impl Default for HexConfig {
    fn default() -> Self {
        Self {
            show_ascii: true,
            show_offset: true,
            color: true,
        }
    }
}
