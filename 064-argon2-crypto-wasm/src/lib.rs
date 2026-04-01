use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use wasm_bindgen::prelude::*;

/// Internal pure Rust function for hashing
fn hash_password_internal(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();

    argon2
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| e.to_string())
}

/// Internal pure Rust function for verification
fn verify_password_internal(hash: &str, password: &str) -> Result<bool, String> {
    let parsed_hash = PasswordHash::new(hash).map_err(|e| e.to_string())?;

    Ok(Argon2::default()
        .verify_password(password.as_bytes(), &parsed_hash)
        .is_ok())
}

#[wasm_bindgen]
pub fn hash_password(password: &str) -> Result<String, JsError> {
    hash_password_internal(password).map_err(|e| JsError::new(&e))
}

#[wasm_bindgen]
pub fn verify_password(hash: &str, password: &str) -> Result<bool, JsError> {
    verify_password_internal(hash, password).map_err(|e| JsError::new(&e))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_native_flow() {
        let password = "native";
        let hash = hash_password_internal(password).expect("Hashing failed");
        assert!(verify_password_internal(&hash, password).expect("Verification failed"));
    }

    #[test]
    fn test_native_fail() {
        let password = "native";
        let hash = hash_password_internal(password).expect("Hashing failed");
        assert!(!verify_password_internal(&hash, "wrong").expect("Verification failed"));
    }

    #[test]
    fn test_boundary_empty() {
        let password = "";
        let hash = hash_password_internal(password).expect("Hashing failed");
        assert!(verify_password_internal(&hash, password).expect("Verification failed"));
    }
}
