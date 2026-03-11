use qrcode_generator_wasm::{generate_svg, QrErrorCorrectionLevel};
use wasm_bindgen_test::*;

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_generate_svg_basic() {
    let result = generate_svg("Hello", QrErrorCorrectionLevel::L, false, None, None);
    assert!(result.is_ok());
    let svg = result.unwrap();
    assert!(svg.contains("<svg"));
}

#[wasm_bindgen_test]
fn test_generate_svg_custom_color() {
    let result = generate_svg(
        "Hello",
        QrErrorCorrectionLevel::M,
        false,
        Some("#FF0000".to_string()),
        Some("#0000FF".to_string()),
    );
    assert!(result.is_ok());
    let svg = result.unwrap();
    // Simple check, exact string might vary
    assert!(svg.contains("<svg"));
}

#[wasm_bindgen_test]
fn test_micro_qr() {
    let result = generate_svg("123", QrErrorCorrectionLevel::L, true, None, None);
    assert!(result.is_ok());
}

#[wasm_bindgen_test]
fn test_micro_qr_fail() {
    let long_string = "A".repeat(100);
    let result = generate_svg(&long_string, QrErrorCorrectionLevel::L, true, None, None);
    assert!(result.is_err());
}
