use qrcode_generator_wasm::{generate_png_data_url, generate_svg, QrErrorCorrectionLevel};

#[test]
fn test_generate_svg_native() {
    let result = generate_svg("Hello", QrErrorCorrectionLevel::L, false, None, None);
    assert!(result.is_ok());
    let svg = result.unwrap();
    // println!("SVG: {}", svg); // Cannot see output easily in cargo test unless failed.
    assert!(
        svg.contains("<svg"),
        "SVG output does not contain <svg tag: {}",
        svg
    );
}

#[test]
fn test_generate_png_native() {
    let result = generate_png_data_url("Hello", QrErrorCorrectionLevel::L, false, None, None);
    assert!(result.is_ok());
    let png = result.unwrap();
    assert!(
        png.starts_with("data:image/png;base64,"),
        "PNG output invalid format: {}",
        png
    );
}

#[test]
fn test_micro_qr_native() {
    let result = generate_svg("123", QrErrorCorrectionLevel::L, true, None, None);
    assert!(result.is_ok());
}
