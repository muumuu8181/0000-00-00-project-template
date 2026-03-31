use image::imageops::FilterType;
use image::ImageOutputFormat;
use std::io::Cursor;
use wasm_bindgen::prelude::*;

// Enable improved error messages
#[wasm_bindgen(start)]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
}

/// Pure Rust implementation for easier testing
pub fn optimize_inner(
    data: &[u8],
    width: u32,
    height: u32,
    quality: u8,
    format: &str,
) -> Result<Vec<u8>, String> {
    // Load the image
    let img = image::load_from_memory(data).map_err(|e| format!("Failed to load image: {}", e))?;

    let mut processed_img = img;

    // Resize logic
    if width > 0 && height > 0 {
        processed_img = processed_img.resize(width, height, FilterType::Lanczos3);
    } else if width > 0 {
        processed_img = processed_img.resize(width, u32::MAX, FilterType::Lanczos3);
    } else if height > 0 {
        processed_img = processed_img.resize(u32::MAX, height, FilterType::Lanczos3);
    }

    let mut buffer = Cursor::new(Vec::new());

    // Determine output format and save
    match format.to_lowercase().as_str() {
        "jpeg" | "jpg" => {
            processed_img
                .write_to(&mut buffer, ImageOutputFormat::Jpeg(quality))
                .map_err(|e| format!("Failed to save JPEG: {}", e))?;
        }
        "png" => {
            processed_img
                .write_to(&mut buffer, ImageOutputFormat::Png)
                .map_err(|e| format!("Failed to save PNG: {}", e))?;
        }
        "webp" => {
            use image::codecs::webp::WebPEncoder;
            // Create encoder (using lossless for compatibility)
            // Note: In real app, we might want lossy/lossless config exposed
            let encoder = WebPEncoder::new_lossless(&mut buffer);

            let rgba = processed_img.to_rgba8();
            encoder
                .encode(&rgba, rgba.width(), rgba.height(), image::ColorType::Rgba8)
                .map_err(|e| format!("Failed to encode WebP: {}", e))?;
        }
        _ => return Err("Unsupported output format".to_string()),
    }

    Ok(buffer.into_inner())
}

#[wasm_bindgen]
pub fn optimize(
    data: &[u8],
    width: u32,
    height: u32,
    quality: u8,
    format: &str,
) -> Result<Vec<u8>, JsValue> {
    optimize_inner(data, width, height, quality, format).map_err(|e| JsValue::from_str(&e))
}

#[cfg(test)]
mod tests {
    use super::*;

    // Helper to create a simple test image (1x1 red pixel)
    fn create_test_image_png() -> Vec<u8> {
        let mut img = image::ImageBuffer::new(10, 10);
        for (_, _, pixel) in img.enumerate_pixels_mut() {
            *pixel = image::Rgb([255u8, 0, 0]);
        }
        let mut buffer = Cursor::new(Vec::new());
        img.write_to(&mut buffer, ImageOutputFormat::Png).unwrap();
        buffer.into_inner()
    }

    #[test]
    fn test_optimize_png_to_jpeg() {
        let data = create_test_image_png();
        let result = optimize_inner(&data, 5, 5, 80, "jpeg");
        assert!(result.is_ok());
        let output = result.unwrap();
        assert!(!output.is_empty());
        // Verify output is actually JPEG
        let loaded = image::load_from_memory(&output).unwrap();
        assert_eq!(loaded.width(), 5);
        assert_eq!(loaded.height(), 5);
    }

    #[test]
    fn test_optimize_resize_only_width() {
        let data = create_test_image_png(); // 10x10
        let result = optimize_inner(&data, 5, 0, 80, "png");
        assert!(result.is_ok());
        let output = result.unwrap();
        let loaded = image::load_from_memory(&output).unwrap();
        assert_eq!(loaded.width(), 5);
        assert_eq!(loaded.height(), 5); // Should scale height proportionally
    }

    #[test]
    fn test_optimize_webp() {
        let data = create_test_image_png();
        let result = optimize_inner(&data, 0, 0, 80, "webp");
        assert!(result.is_ok());
        let output = result.unwrap();
        assert!(!output.is_empty());
    }

    #[test]
    fn test_invalid_image() {
        let data = vec![0, 1, 2]; // Not an image
        let result = optimize_inner(&data, 10, 10, 80, "png");
        assert!(result.is_err());
    }
}
