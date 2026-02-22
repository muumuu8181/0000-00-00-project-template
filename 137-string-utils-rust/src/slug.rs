extern crate alloc;
use alloc::string::String;
use unicode_normalization::UnicodeNormalization;

/// Converts a string to a URL-friendly slug.
///
/// This function performs the following operations:
/// 1. Normalizes the string to NFKD form (decomposing characters).
/// 2. Converts characters to lowercase.
/// 3. Retains only ASCII alphanumeric characters.
/// 4. Replaces whitespace and other separators with a single hyphen.
/// 5. Trims leading and trailing hyphens.
///
/// # Examples
/// ```
/// use string_utils::slug::slugify;
/// assert_eq!(slugify("Hello World!"), "hello-world");
/// assert_eq!(slugify("Héllò Wörld"), "hello-world");
/// assert_eq!(slugify("Rust & C++"), "rust-c");
/// ```
pub fn slugify(s: &str) -> String {
    let mut slug = String::with_capacity(s.len());
    let mut prev_is_sep = true; // Treat start as separator to avoid leading dash

    for c in s.nfkd() {
        if c.is_ascii_alphanumeric() {
            slug.push(c.to_ascii_lowercase());
            prev_is_sep = false;
        } else if (c.is_whitespace() || c == '-' || c == '_' || c == '/' || c == '.' || c == '\\')
            && !prev_is_sep
        {
            slug.push('-');
            prev_is_sep = true;
        }
        // Ignore other characters (like combining marks, punctuation)
    }

    // Trim trailing separator if any
    if slug.ends_with('-') {
        slug.pop();
    }

    slug
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_slugify_basic() {
        assert_eq!(slugify("Hello World"), "hello-world");
    }

    #[test]
    fn test_slugify_accents() {
        assert_eq!(slugify("Héllò Wörld"), "hello-world");
        assert_eq!(slugify("Crème Brûlée"), "creme-brulee");
    }

    #[test]
    fn test_slugify_special_chars() {
        assert_eq!(slugify("Rust & C++"), "rust-c"); // & and + are ignored/removed
        assert_eq!(slugify("foo@bar.com"), "foobar-com"); // . is a separator, @ is removed
    }

    #[test]
    fn test_slugify_separators() {
        assert_eq!(slugify("foo_bar"), "foo-bar");
        assert_eq!(slugify("foo  bar"), "foo-bar");
        assert_eq!(slugify("--foo--bar--"), "foo-bar");
    }

    #[test]
    fn test_slugify_empty() {
        assert_eq!(slugify(""), "");
    }
}
