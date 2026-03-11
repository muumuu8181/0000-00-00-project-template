use base64::engine::general_purpose;
use base64::Engine as _;
use image::{ImageBuffer, ImageOutputFormat, Rgba};
use qrcode::render::svg;
use qrcode::{Color, EcLevel, QrCode, Version};
use std::io::Cursor;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
#[derive(Copy, Clone)]
pub enum QrErrorCorrectionLevel {
    L,
    M,
    Q,
    H,
}

#[wasm_bindgen]
pub fn generate_svg(
    text: &str,
    ec_level: QrErrorCorrectionLevel,
    is_micro: bool,
    dark_color: Option<String>,
    light_color: Option<String>,
) -> Result<String, String> {
    let code = create_qr_code(text, ec_level, is_micro)?;

    let dark = dark_color.as_deref().unwrap_or("#000000");
    let light = light_color.as_deref().unwrap_or("#FFFFFF");

    let svg = code
        .render::<svg::Color>()
        .min_dimensions(200, 200)
        .dark_color(svg::Color(dark))
        .light_color(svg::Color(light))
        .build();

    Ok(svg)
}

#[wasm_bindgen]
pub fn generate_png_data_url(
    text: &str,
    ec_level: QrErrorCorrectionLevel,
    is_micro: bool,
    dark_color: Option<String>,
    light_color: Option<String>,
) -> Result<String, String> {
    let code = create_qr_code(text, ec_level, is_micro)?;

    let dark_hex = dark_color.as_deref().unwrap_or("#000000");
    let light_hex = light_color.as_deref().unwrap_or("#FFFFFF");

    let dark_pixel = parse_hex_color(dark_hex)?;
    let light_pixel = parse_hex_color(light_hex)?;

    let width = code.width();
    let min_size = 200;
    // Ensure at least some scaling, and handle small width gracefully
    let scale = if width > 0 {
        (min_size / width).max(4)
    } else {
        4
    } as u32;

    let img_width = (width as u32) * scale;
    // If width is 0 (empty QR?), img_width is 0. But create_qr_code shouldn't return empty.

    let mut image: ImageBuffer<Rgba<u8>, Vec<u8>> = ImageBuffer::new(img_width, img_width);

    for (x, y, pixel) in image.enumerate_pixels_mut() {
        let module_x = (x / scale) as usize;
        let module_y = (y / scale) as usize;

        if module_x < width && module_y < width {
            let color = match code[(module_x, module_y)] {
                Color::Dark => dark_pixel,
                Color::Light => light_pixel,
            };
            *pixel = color;
        } else {
            *pixel = light_pixel;
        }
    }

    let mut bytes: Vec<u8> = Vec::new();
    image
        .write_to(&mut Cursor::new(&mut bytes), ImageOutputFormat::Png)
        .map_err(|e| e.to_string())?;

    let b64 = general_purpose::STANDARD.encode(&bytes);
    Ok(format!("data:image/png;base64,{}", b64))
}

fn create_qr_code(
    text: &str,
    ec_level: QrErrorCorrectionLevel,
    is_micro: bool,
) -> Result<QrCode, String> {
    let level = map_ec_level(ec_level);
    if is_micro {
        for v in 1..=4 {
            if let Ok(code) = QrCode::with_version(text, Version::Micro(v), level) {
                return Ok(code);
            }
        }
        Err("Content too large for Micro QR code".to_string())
    } else {
        QrCode::with_error_correction_level(text, level).map_err(|e| e.to_string())
    }
}

fn map_ec_level(level: QrErrorCorrectionLevel) -> EcLevel {
    match level {
        QrErrorCorrectionLevel::L => EcLevel::L,
        QrErrorCorrectionLevel::M => EcLevel::M,
        QrErrorCorrectionLevel::Q => EcLevel::Q,
        QrErrorCorrectionLevel::H => EcLevel::H,
    }
}

fn parse_hex_color(hex: &str) -> Result<Rgba<u8>, String> {
    let hex = hex.trim_start_matches('#');
    if hex.len() != 6 {
        return Err("Invalid hex color length (expected 6 chars, e.g. FF0000)".to_string());
    }
    let r = u8::from_str_radix(&hex[0..2], 16).map_err(|_| "Invalid hex")?;
    let g = u8::from_str_radix(&hex[2..4], 16).map_err(|_| "Invalid hex")?;
    let b = u8::from_str_radix(&hex[4..6], 16).map_err(|_| "Invalid hex")?;
    Ok(Rgba([r, g, b, 255]))
}
