#![no_std]

//! Comprehensive string utility library for Rust.
//!
//! This library provides various string manipulation utilities, including:
//! - Case conversion (snake, camel, kebab, pascal, train)
//! - Slugification
//! - Truncation (grapheme-aware)
//! - Word wrapping
//! - Unicode normalization
//! - Similarity scoring (Levenshtein)
//!
//! It is designed to be `no_std` compatible, relying only on `alloc`.

extern crate alloc;

pub mod case;
pub mod manipulation;
pub mod similarity;
pub mod slug;
pub mod unicode;

// Re-exports for convenience if desired, but modules are cleaner.
// For now, let's keep them in modules to avoid name collisions (e.g. truncate is common).
// Users can `use string_utils::case::to_snake_case;` or `use string_utils::truncate;` if re-exported.
// Let's verify standard practices. Often utility crates re-export common functions at top level if distinct.
// `truncate` might collide with file system truncate.
// `slugify` is unique.
// `levenshtein` is unique.
// `to_snake_case` etc are unique.
// `word_wrap` is unique.
// `to_nfc` is unique.
// I'll re-export everything for ease of use, as requested "comprehensive utility library".

pub use case::*;
pub use manipulation::*;
pub use similarity::*;
pub use slug::*;
pub use unicode::*;
