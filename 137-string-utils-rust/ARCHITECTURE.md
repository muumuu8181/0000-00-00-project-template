# Architecture

This document describes the high-level architecture of `string_utils`.

## Design Goals

1.  **Comprehensiveness**: Provide a wide range of string manipulation utilities in a single library.
2.  **`no_std` Compatibility**: Ensure the library can be used in embedded or WASM environments where `std` is not available (though `alloc` is required).
3.  **Unicode Correctness**: Use proper Unicode algorithms for normalization, segmentation, and case conversion.

## Component Structure

The library is organized into the following modules:

-   **`src/lib.rs`**: The entry point. It exports all sub-modules and handles `no_std` configuration.
-   **`src/case.rs`**: Handles case conversions (Snake, Camel, Kebab, Pascal, Train). It iterates over characters and builds new strings based on state (e.g., `prev_is_lower`).
-   **`src/slug.rs`**: Implements slugification. It uses `unicode-normalization` (NFKD) to decompose characters, filters for ASCII alphanumerics, and handles separators.
-   **`src/manipulation.rs`**: Handles string manipulation like truncation and word wrapping. It uses `unicode-segmentation` to correctly handle grapheme clusters (e.g., Emoji sequences).
-   **`src/similarity.rs`**: Implements similarity algorithms (Levenshtein distance) using an optimized iterative approach (O(min(m,n)) space).
-   **`src/unicode.rs`**: Provides wrappers for Unicode normalization forms (NFC, NFD, NFKC, NFKD) using `unicode-normalization`.

## Dependencies

-   **`unicode-segmentation`**: Used for splitting strings into grapheme clusters. This is essential for `truncate` and `word_wrap` to avoid splitting multi-byte characters or emoji sequences.
-   **`unicode-normalization`**: Used for decomposing characters in `slugify` and providing normalization utilities in `unicode.rs`.
-   **`alloc`**: The library relies on the standard `alloc` crate for `String` and `Vec` types, making it compatible with `no_std` environments that have an allocator.

## Data Flow

All functions take string slices (`&str`) as input and return new `String` objects (or `usize` for scores). The library does not modify strings in place to ensure safety and simplicity.
