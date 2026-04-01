#![cfg(target_arch = "wasm32")]

extern crate wasm_bindgen_test;
use argon2_crypto_wasm::{hash_password, verify_password};
use wasm_bindgen_test::*;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_hash_and_verify() {
    let password = "password123";
    let hash = hash_password(password).expect("Hashing failed");
    // Argon2id default prefix
    assert!(hash.starts_with("$argon2id$"));

    let is_valid = verify_password(&hash, password).expect("Verification failed");
    assert!(is_valid);
}

#[wasm_bindgen_test]
fn test_verify_fail() {
    let password = "password123";
    let hash = hash_password(password).expect("Hashing failed");

    let is_valid = verify_password(&hash, "wrongpassword").expect("Verification failed");
    assert!(!is_valid);
}

#[wasm_bindgen_test]
fn test_empty_password() {
    let password = "";
    let hash = hash_password(password).expect("Hashing failed");

    let is_valid = verify_password(&hash, password).expect("Verification failed");
    assert!(is_valid);
}
