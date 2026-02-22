extern crate alloc;
use alloc::string::String;
use unicode_normalization::UnicodeNormalization;

/// Normalizes a string to Canonical Decomposition, followed by Canonical Composition (NFC).
///
/// # Examples
/// ```
/// use string_utils::unicode::to_nfc;
/// let s = "e\u{301}"; // e + combining acute
/// assert_eq!(to_nfc(s), "\u{00e9}"); // é
/// ```
pub fn to_nfc(s: &str) -> String {
    s.nfc().collect()
}

/// Normalizes a string to Canonical Decomposition (NFD).
///
/// # Examples
/// ```
/// use string_utils::unicode::to_nfd;
/// let s = "\u{00e9}"; // é
/// assert_eq!(to_nfd(s), "e\u{301}"); // e + combining acute
/// ```
pub fn to_nfd(s: &str) -> String {
    s.nfd().collect()
}

/// Normalizes a string to Compatibility Decomposition, followed by Canonical Composition (NFKC).
///
/// # Examples
/// ```
/// use string_utils::unicode::to_nfkc;
/// let s = "\u{FB01}"; // fi ligature
/// assert_eq!(to_nfkc(s), "fi");
/// ```
pub fn to_nfkc(s: &str) -> String {
    s.nfkc().collect()
}

/// Normalizes a string to Compatibility Decomposition (NFKD).
///
/// # Examples
/// ```
/// use string_utils::unicode::to_nfkd;
/// let s = "\u{FB01}"; // fi ligature
/// assert_eq!(to_nfkd(s), "f\u{0069}"); // f + i (separated) - wait, NFD of "fi" is just "f" "i"?
/// // Actually "fi" ligature decomposes to "f" + "i" in compatibility forms.
/// // "f" and "i" are base chars.
/// ```
pub fn to_nfkd(s: &str) -> String {
    s.nfkd().collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_nfc() {
        let s = "e\u{301}";
        assert_eq!(to_nfc(s), "\u{00e9}");
    }

    #[test]
    fn test_nfd() {
        let s = "\u{00e9}";
        assert_eq!(to_nfd(s), "e\u{301}");
    }

    #[test]
    fn test_nfkc() {
        let s = "ﬁ"; // U+FB01
        assert_eq!(to_nfkc(s), "fi");
    }

    #[test]
    fn test_nfkd() {
        let s = "ﬁ"; // U+FB01
        assert_eq!(to_nfkd(s), "fi");
    }
}
