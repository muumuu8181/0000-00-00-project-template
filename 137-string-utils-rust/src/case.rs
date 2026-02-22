extern crate alloc;
use alloc::string::String;
use alloc::vec::Vec;

/// Converts a string to snake_case.
///
/// # Examples
/// ```
/// use string_utils::case::to_snake_case;
/// assert_eq!(to_snake_case("camelCase"), "camel_case");
/// assert_eq!(to_snake_case("PascalCase"), "pascal_case");
/// assert_eq!(to_snake_case("kebab-case"), "kebab_case");
/// ```
pub fn to_snake_case(s: &str) -> String {
    let mut result = String::new();
    let mut prev_is_lower = false;

    for (i, c) in s.char_indices() {
        if c == '_' || c == '-' || c == ' ' {
            result.push('_');
            prev_is_lower = false;
        } else if c.is_uppercase() {
            if (prev_is_lower
                || (i > 0 && i + 1 < s.len() && s.chars().nth(i + 1).unwrap().is_lowercase()))
                && !result.is_empty()
                && !result.ends_with('_')
            {
                result.push('_');
            }
            result.push(c.to_ascii_lowercase());
            prev_is_lower = false;
        } else {
            result.push(c);
            prev_is_lower = true;
        }
    }

    // Clean up multiple underscores
    let mut cleaned = String::new();
    let mut last_was_underscore = false;
    for c in result.chars() {
        if c == '_' {
            if !last_was_underscore {
                cleaned.push(c);
                last_was_underscore = true;
            }
        } else {
            cleaned.push(c);
            last_was_underscore = false;
        }
    }

    cleaned.trim_matches('_').into()
}

/// Converts a string to kebab-case.
///
/// # Examples
/// ```
/// use string_utils::case::to_kebab_case;
/// assert_eq!(to_kebab_case("camelCase"), "camel-case");
/// ```
pub fn to_kebab_case(s: &str) -> String {
    to_snake_case(s).replace('_', "-")
}

/// Converts a string to Train-Case.
///
/// # Examples
/// ```
/// use string_utils::case::to_train_case;
/// assert_eq!(to_train_case("camelCase"), "Camel-Case");
/// ```
pub fn to_train_case(s: &str) -> String {
    to_kebab_case(s)
        .split('-')
        .map(|word| {
            let mut chars = word.chars();
            match chars.next() {
                None => String::new(),
                Some(f) => f.to_uppercase().collect::<String>() + chars.as_str(),
            }
        })
        .collect::<Vec<String>>()
        .join("-")
}

/// Converts a string to camelCase.
///
/// # Examples
/// ```
/// use string_utils::case::to_camel_case;
/// assert_eq!(to_camel_case("snake_case"), "snakeCase");
/// ```
pub fn to_camel_case(s: &str) -> String {
    let pascal = to_pascal_case(s);
    let mut chars = pascal.chars();
    match chars.next() {
        None => String::new(),
        Some(c) => c.to_lowercase().collect::<String>() + chars.as_str(),
    }
}

/// Converts a string to PascalCase.
///
/// # Examples
/// ```
/// use string_utils::case::to_pascal_case;
/// assert_eq!(to_pascal_case("snake_case"), "SnakeCase");
/// ```
pub fn to_pascal_case(s: &str) -> String {
    let snake = to_snake_case(s);
    snake
        .split('_')
        .map(|word| {
            let mut chars = word.chars();
            match chars.next() {
                None => String::new(),
                Some(f) => f.to_uppercase().collect::<String>() + chars.as_str(),
            }
        })
        .collect::<String>()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_to_snake_case() {
        assert_eq!(to_snake_case("HelloWorld"), "hello_world");
        assert_eq!(to_snake_case("helloWorld"), "hello_world");
        assert_eq!(to_snake_case("hello-world"), "hello_world");
        assert_eq!(to_snake_case("hello_world"), "hello_world");
        assert_eq!(to_snake_case("Hello World"), "hello_world");
        assert_eq!(to_snake_case("HTMLParser"), "html_parser");
        assert_eq!(to_snake_case("JSON"), "json");
    }

    #[test]
    fn test_to_kebab_case() {
        assert_eq!(to_kebab_case("HelloWorld"), "hello-world");
        assert_eq!(to_kebab_case("HTMLParser"), "html-parser");
    }

    #[test]
    fn test_to_camel_case() {
        assert_eq!(to_camel_case("hello_world"), "helloWorld");
        assert_eq!(to_camel_case("Hello World"), "helloWorld");
        assert_eq!(to_camel_case("HTMLParser"), "htmlParser");
    }

    #[test]
    fn test_to_pascal_case() {
        assert_eq!(to_pascal_case("hello_world"), "HelloWorld");
        assert_eq!(to_pascal_case("hello-world"), "HelloWorld");
    }

    #[test]
    fn test_to_train_case() {
        assert_eq!(to_train_case("hello_world"), "Hello-World");
        assert_eq!(to_train_case("hello world"), "Hello-World");
    }
}
