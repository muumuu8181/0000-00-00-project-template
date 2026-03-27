use wasm_bindgen::prelude::*;
use qrcode::{QrCode, Version, EcLevel};
use qrcode::types::QrError;
use qrcode::render::svg;
use image::{Rgb, ImageFormat};
use std::io::Cursor;
use js_sys::Array;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

pub fn set_panic_hook() {
    console_error_panic_hook::set_once();
}

#[wasm_bindgen]
pub struct QrOptions {
    ecc_level: String,
    pub is_micro: bool,
    pub margin: u32,
    pub width: u32,
    fg_color: String,
    bg_color: String,
}

impl Default for QrOptions {
    fn default() -> Self {
        Self::new()
    }
}

#[wasm_bindgen]
impl QrOptions {
    #[wasm_bindgen(constructor)]
    pub fn new() -> QrOptions {
        QrOptions {
            ecc_level: "M".to_string(),
            is_micro: false,
            margin: 4,
            width: 256,
            fg_color: "#000000".to_string(),
            bg_color: "#FFFFFF".to_string(),
        }
    }

    #[wasm_bindgen(getter)]
    pub fn ecc_level(&self) -> String {
        self.ecc_level.clone()
    }

    #[wasm_bindgen(setter)]
    pub fn set_ecc_level(&mut self, ecc_level: String) {
        self.ecc_level = ecc_level;
    }

    #[wasm_bindgen(getter)]
    pub fn fg_color(&self) -> String {
        self.fg_color.clone()
    }

    #[wasm_bindgen(setter)]
    pub fn set_fg_color(&mut self, fg_color: String) {
        self.fg_color = fg_color;
    }

    #[wasm_bindgen(getter)]
    pub fn bg_color(&self) -> String {
        self.bg_color.clone()
    }

    #[wasm_bindgen(setter)]
    pub fn set_bg_color(&mut self, bg_color: String) {
        self.bg_color = bg_color;
    }
}

// Helper to parse EC Level
fn parse_ec_level(level: &str) -> EcLevel {
    match level.to_uppercase().as_str() {
        "L" => EcLevel::L,
        "M" => EcLevel::M,
        "Q" => EcLevel::Q,
        "H" => EcLevel::H,
        _ => EcLevel::M,
    }
}

// Helper to parse hex
fn parse_hex_color(hex: &str) -> Rgb<u8> {
    let hex = hex.trim_start_matches('#');
    if hex.len() >= 6 {
        let r = u8::from_str_radix(&hex[0..2], 16).unwrap_or(0);
        let g = u8::from_str_radix(&hex[2..4], 16).unwrap_or(0);
        let b = u8::from_str_radix(&hex[4..6], 16).unwrap_or(0);
        Rgb([r, g, b])
    } else {
        // Fallback to black
        Rgb([0, 0, 0])
    }
}

// Factor out common logic
fn make_qr_code(text: &str, options: &QrOptions) -> Result<QrCode, QrError> {
    let ec_level = parse_ec_level(&options.ecc_level);

    if options.is_micro {
        let mut best_code = Err(QrError::DataTooLong);
        // Micro QR versions: 1, 2, 3, 4 corresponding to M1, M2, M3, M4
        for v in 1i16..=4 {
            let result = QrCode::with_version(text, Version::Micro(v), ec_level);
            if result.is_ok() {
                best_code = result;
                break;
            }
        }
        best_code
    } else {
        QrCode::with_error_correction_level(text, ec_level)
    }
}

#[wasm_bindgen]
pub fn generate_qr_svg(text: &str, options: &QrOptions) -> Result<String, JsValue> {
    let code = make_qr_code(text, options)
        .map_err(|e| JsValue::from_str(&format!("Failed to generate QR code: {}", e)))?;

    let svg_string = code.render::<svg::Color>()
        .min_dimensions(options.width, options.width)
        .dark_color(svg::Color(&options.fg_color))
        .light_color(svg::Color(&options.bg_color))
        .quiet_zone(options.margin > 0)
        .build();

    Ok(svg_string)
}

#[wasm_bindgen]
pub fn generate_qr_png(text: &str, options: &QrOptions) -> Result<Vec<u8>, JsValue> {
    let code = make_qr_code(text, options)
        .map_err(|e| JsValue::from_str(&format!("Failed to generate QR code: {}", e)))?;

    let fg = parse_hex_color(&options.fg_color);
    let bg = parse_hex_color(&options.bg_color);

    let image = code.render::<Rgb<u8>>()
        .min_dimensions(options.width, options.width)
        .dark_color(fg)
        .light_color(bg)
        .quiet_zone(options.margin > 0)
        .build();

    let mut bytes: Vec<u8> = Vec::new();
    let mut cursor = Cursor::new(&mut bytes);
    image.write_to(&mut cursor, ImageFormat::Png)
        .map_err(|e| JsValue::from_str(&format!("Failed to write PNG: {}", e)))?;

    Ok(bytes)
}

#[wasm_bindgen]
pub fn generate_qr_matrix(text: &str, options: &QrOptions) -> Result<Array, JsValue> {
    let code = make_qr_code(text, options)
        .map_err(|e| JsValue::from_str(&format!("Failed to generate QR code: {}", e)))?;

    let colors = code.to_colors();
    let width = code.width();

    let result = Array::new();
    for row in 0..width {
        let row_array = Array::new();
        for col in 0..width {
            let index = row * width + col;
            let is_dark = match colors[index] {
                qrcode::Color::Dark => true,
                qrcode::Color::Light => false,
            };
            row_array.push(&JsValue::from(is_dark));
        }
        result.push(&row_array);
    }

    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_qr_options_default() {
        let opts = QrOptions::new();
        assert_eq!(opts.ecc_level, "M");
        assert_eq!(opts.margin, 4);
    }

    #[test]
    fn test_make_qr_code_normal() {
        let opts = QrOptions::new();
        let result = make_qr_code("Hello", &opts);
        assert!(result.is_ok());
    }

    #[test]
    fn test_micro_qr_generation() {
        let mut opts = QrOptions::new();
        opts.is_micro = true;
        // Small text should fit in Micro QR
        let result = make_qr_code("123", &opts);
        assert!(result.is_ok());
    }

    #[test]
    fn test_micro_qr_too_long() {
        let mut opts = QrOptions::new();
        opts.is_micro = true;
        // Long text should fail Micro QR
        let long_text = "A".repeat(100);
        let result = make_qr_code(&long_text, &opts);
        assert!(result.is_err());
    }
}
