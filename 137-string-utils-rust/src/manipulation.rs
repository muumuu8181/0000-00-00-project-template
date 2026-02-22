extern crate alloc;
use alloc::string::String;
use unicode_segmentation::UnicodeSegmentation;

/// Truncates a string to a maximum length of grapheme clusters.
///
/// This ensures that multi-byte characters and combining characters (like emoji) are not split incorrectly.
///
/// # Examples
/// ```
/// use string_utils::manipulation::truncate;
/// assert_eq!(truncate("Hello World", 5), "Hello");
/// assert_eq!(truncate("👨‍👩‍👧‍👦 Family", 1), "👨‍👩‍👧‍👦");
/// ```
pub fn truncate(s: &str, max_len: usize) -> String {
    if max_len == 0 {
        return String::new();
    }

    s.graphemes(true).take(max_len).collect()
}

/// Wraps text to a specified width based on grapheme cluster count.
///
/// This function performs a simple greedy word wrap. It does not hyphenate words.
/// If a single word is longer than the width, it will be placed on its own line.
///
/// # Examples
/// ```
/// use string_utils::manipulation::word_wrap;
/// let text = "The quick brown fox jumps over the lazy dog";
/// let wrapped = word_wrap(text, 10);
/// assert_eq!(wrapped, "The quick\nbrown fox\njumps over\nthe lazy\ndog");
/// ```
pub fn word_wrap(s: &str, width: usize) -> String {
    if width == 0 {
        // Degenerate case: wrap every word? Or just return as is?
        // Usually width 0 is invalid, let's treat it as "wrap at every opportunity"
        // But let's handle it gracefully by just returning the string with newlines instead of spaces maybe?
        // Or simply returning empty string?
        // Let's assume minimum width 1 effectively for logic, or just return original to avoid infinite loops if any.
        // Actually, if width is 0, nothing fits. Everything goes to new line?
        // Let's implement it such that it tries to fit, fails, puts on new line.
        // But if word > 0, it fits on new line.
        // So effectively one word per line.
    }

    let mut result = String::new();
    let mut current_line_len = 0;

    // We split by whitespace to get words.
    // Note: This loses the original whitespace characters (tabs, multiple spaces).
    // A more robust wrapper might preserve them, but simple word wrap usually collapses whitespace.
    for word in s.split_whitespace() {
        let word_len = word.graphemes(true).count();

        if result.is_empty() {
            result.push_str(word);
            current_line_len = word_len;
        } else {
            // Check if word fits on current line
            // +1 for the space we would add
            if current_line_len + 1 + word_len <= width {
                result.push(' ');
                result.push_str(word);
                current_line_len += 1 + word_len;
            } else {
                result.push('\n');
                result.push_str(word);
                current_line_len = word_len;
            }
        }
    }

    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_truncate() {
        assert_eq!(truncate("Hello", 3), "Hel");
        assert_eq!(truncate("Hello", 10), "Hello");
        assert_eq!(truncate("A", 0), "");
    }

    #[test]
    fn test_truncate_unicode() {
        assert_eq!(truncate("こんにちは", 3), "こんに"); // 3 graphemes
        assert_eq!(truncate("👨‍👩‍👧‍👦 Family", 1), "👨‍👩‍👧‍👦"); // 1 grapheme for the family emoji sequence
        assert_eq!(truncate("e\u{301}", 1), "e\u{301}"); // combining accent is part of grapheme
    }

    #[test]
    fn test_word_wrap() {
        let text = "The quick brown fox";
        assert_eq!(word_wrap(text, 10), "The quick\nbrown fox");

        let text2 = "hello world";
        assert_eq!(word_wrap(text2, 5), "hello\nworld");
    }

    #[test]
    fn test_word_wrap_long_word() {
        let text = "antidisestablishmentarianism is long";
        assert_eq!(word_wrap(text, 10), "antidisestablishmentarianism\nis long");
    }

    #[test]
    fn test_word_wrap_unicode() {
        let text = "こんにちは 世界";
        // "こんにちは" is 5 graphemes (usually treated as wide chars in terminals, but grapheme count is 5)
        // "世界" is 2.
        // If width is 6.
        // "こんにちは" (5) fits.
        // " " (1) + "世界" (2) = 3. Total 5+1+2 = 8 > 6.
        // New line.
        assert_eq!(word_wrap(text, 6), "こんにちは\n世界");
    }
}
