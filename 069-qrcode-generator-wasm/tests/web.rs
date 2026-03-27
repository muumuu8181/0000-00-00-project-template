use wasm_bindgen_test::*;
use qrcode_generator_wasm::{generate_qr_svg, generate_qr_png, QrOptions};

wasm_bindgen_test_configure!(run_in_browser);

#[wasm_bindgen_test]
fn test_generate_svg_wasm() {
    let opts = QrOptions::new();
    let result = generate_qr_svg("WASM Test", &opts);
    assert!(result.is_ok());
    let svg = result.unwrap();
    assert!(svg.contains("<svg"));
}

#[wasm_bindgen_test]
fn test_generate_png_wasm() {
    let opts = QrOptions::new();
    let result = generate_qr_png("WASM Test", &opts);
    assert!(result.is_ok());
    let png = result.unwrap();
    assert!(png.len() > 0);
}

#[wasm_bindgen_test]
fn test_micro_qr_failure() {
    let mut opts = QrOptions::new();
    opts.is_micro = true;
    let long_text = "A".repeat(100);
    let result = generate_qr_svg(&long_text, &opts);
    assert!(result.is_err());
}
