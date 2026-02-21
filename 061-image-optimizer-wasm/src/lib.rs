use image::codecs::jpeg::JpegEncoder;
use image::{ImageEncoder, ImageFormat};
use std::io::Cursor;
use wasm_bindgen::prelude::*;

// Enable console_error_panic_hook for better error messages
#[wasm_bindgen]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

// Internal function (pure Rust) to allow testing with cargo test
fn optimize_internal(
    data: &[u8],
    width: u32,
    height: u32,
    format: &str,
    quality: u8,
) -> Result<Vec<u8>, String> {
    let img = image::load_from_memory(data).map_err(|e| format!("Failed to load image: {}", e))?;

    let resized_img = if width > 0 && height > 0 {
        img.resize_exact(width, height, image::imageops::FilterType::Lanczos3)
    } else {
        img
    };

    let mut result_data = Cursor::new(Vec::new());

    match format.to_lowercase().as_str() {
        "png" => {
            resized_img
                .write_to(&mut result_data, ImageFormat::Png)
                .map_err(|e| format!("Failed to write PNG: {}", e))?;
        }
        "jpeg" | "jpg" => {
            let encoder = JpegEncoder::new_with_quality(&mut result_data, quality);
            encoder
                .write_image(
                    resized_img.as_bytes(),
                    resized_img.width(),
                    resized_img.height(),
                    resized_img.color().into(),
                )
                .map_err(|e| format!("Failed to write JPEG: {}", e))?;
        }
        "webp" => {
            resized_img
                .write_to(&mut result_data, ImageFormat::WebP)
                .map_err(|e| format!("Failed to write WebP: {}", e))?;
        }
        _ => return Err("Unsupported format".to_string()),
    };

    Ok(result_data.into_inner())
}

#[wasm_bindgen]
pub fn optimize_image(
    data: &[u8],
    width: u32,
    height: u32,
    format: &str,
    quality: u8,
) -> Result<Vec<u8>, JsValue> {
    optimize_internal(data, width, height, format, quality).map_err(|e| JsValue::from_str(&e))
}

#[cfg(test)]
mod tests {
    use super::*;
    use image::{ImageBuffer, Rgb};

    fn create_test_image(width: u32, height: u32) -> Vec<u8> {
        let mut img: ImageBuffer<Rgb<u8>, Vec<u8>> = ImageBuffer::new(width, height);
        for pixel in img.pixels_mut() {
            *pixel = Rgb([255, 0, 0]); // Red
        }
        let mut buffer = Cursor::new(Vec::new());
        img.write_to(&mut buffer, ImageFormat::Png).unwrap();
        buffer.into_inner()
    }

    #[test]
    fn test_optimize_resize() {
        let input_data = create_test_image(100, 100);
        let result = optimize_internal(&input_data, 50, 50, "png", 80).unwrap();

        let loaded = image::load_from_memory(&result).unwrap();
        assert_eq!(loaded.width(), 50);
        assert_eq!(loaded.height(), 50);
    }

    #[test]
    fn test_optimize_format_jpeg() {
        let input_data = create_test_image(100, 100);
        let result = optimize_internal(&input_data, 100, 100, "jpeg", 80).unwrap();

        let format = image::guess_format(&result).unwrap();
        assert_eq!(format, ImageFormat::Jpeg);
    }

    #[test]
    fn test_optimize_format_webp() {
        let input_data = create_test_image(100, 100);
        let result = optimize_internal(&input_data, 100, 100, "webp", 80);

        if let Ok(data) = result {
            let format = image::guess_format(&data).unwrap();
            assert_eq!(format, ImageFormat::WebP);
        } else {
            // Panic to alert failure
            panic!("WebP encoding failed");
        }
    }

    #[test]
    fn test_invalid_input() {
        let input_data = vec![0, 1, 2]; // Garbage
        let result = optimize_internal(&input_data, 100, 100, "png", 80);
        assert!(result.is_err());
    }
}
