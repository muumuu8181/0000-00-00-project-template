use argon2_crypto_wasm::{hash_password, verify_password};
use wasm_bindgen_test::*;

#[wasm_bindgen_test]
fn test_hash_verify_wasm() {
    let password = "wasm_password";
    let hash = hash_password(password).expect("Hashing failed");
    assert!(verify_password(&hash, password));
    assert!(!verify_password(&hash, "wrong_one"));
}
