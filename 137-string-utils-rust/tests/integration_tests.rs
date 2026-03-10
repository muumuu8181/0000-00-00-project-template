use string_utils::*;

#[test]
fn test_case_conversion_integration() {
    let s = "Hello World_foo-bar";
    assert_eq!(to_snake_case(s), "hello_world_foo_bar");
    assert_eq!(to_camel_case(s), "helloWorldFooBar");
    assert_eq!(to_kebab_case(s), "hello-world-foo-bar");
    assert_eq!(to_pascal_case(s), "HelloWorldFooBar");
    assert_eq!(to_train_case(s), "Hello-World-Foo-Bar");
}

#[test]
fn test_slugify_integration() {
    assert_eq!(slugify("  Hello   World!  "), "hello-world");
    assert_eq!(slugify("Rust/Cargo/Crates.io"), "rust-cargo-crates-io");
    assert_eq!(slugify("C# and C++"), "c-and-c");
    assert_eq!(slugify("Crème brûlée"), "creme-brulee");
}

#[test]
fn test_manipulation_integration() {
    let text = "The quick brown fox jumps over the lazy dog";
    // "The quick " is 10 chars.
    assert_eq!(truncate(text, 10), "The quick ");
    assert_eq!(
        word_wrap(text, 10),
        "The quick\nbrown fox\njumps over\nthe lazy\ndog"
    );

    // Grapheme check
    let emoji = "👨‍👩‍👧‍👦 Family";
    assert_eq!(truncate(emoji, 1), "👨‍👩‍👧‍👦");
}

#[test]
fn test_similarity_integration() {
    assert_eq!(levenshtein("kitten", "sitting"), 3);
    assert_eq!(levenshtein("flaw", "lawn"), 2);
    assert_eq!(levenshtein("sunday", "saturday"), 3);
}

#[test]
fn test_unicode_integration() {
    let s = "e\u{301}"; // combining acute
    assert_eq!(to_nfc(s), "\u{00e9}"); // precomposed é
    assert_eq!(to_nfd("\u{00e9}"), s);
}

#[test]
fn test_edge_cases() {
    // Empty strings
    assert_eq!(to_snake_case(""), "");
    assert_eq!(slugify(""), "");
    assert_eq!(truncate("", 5), "");
    assert_eq!(levenshtein("", ""), 0);

    // Single char
    assert_eq!(to_snake_case("A"), "a");
    assert_eq!(slugify("A"), "a");

    // Strings with only separators
    assert_eq!(slugify("---"), "");
    // My implementation of snake_case cleans up leading/trailing underscores
    assert_eq!(to_snake_case("___"), "");
    assert_eq!(to_kebab_case("---"), "");
}

#[test]
fn test_unicode_normalization_edge_cases() {
    // Hangul (Korean)
    // Decomposed hangul syllables vs composed.
    let composed = "한"; // U+D55C
    let decomposed = "\u{1112}\u{1161}\u{11AB}"; // Jamo
    assert_eq!(to_nfd(composed), decomposed);
    assert_eq!(to_nfc(decomposed), composed);
}
