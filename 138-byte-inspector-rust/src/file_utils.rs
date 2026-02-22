use anyhow::{Context, Result};
use memmap2::Mmap;
use std::fs::File;
use std::path::Path;

/// A wrapper around memory-mapped file for efficient random access.
///
/// This struct holds the underlying `File` handle to ensure the memory map remains valid
/// and provides safe access to the file contents as a byte slice.
pub struct FileWrapper {
    _file: File, // Keep file handle alive
    mmap: Option<Mmap>, // Option to handle empty files
    pub path: String,
}

impl FileWrapper {
    /// Opens a file and creates a memory map.
    ///
    /// # Arguments
    ///
    /// * `path` - Path to the file to open.
    ///
    /// # Returns
    ///
    /// A `Result` containing the `FileWrapper` on success, or an error if the file
    /// cannot be opened or mapped.
    pub fn open(path: impl AsRef<Path>) -> Result<Self> {
        let path_buf = path.as_ref().to_path_buf();
        let path_str = path_buf.to_string_lossy().into_owned();

        let file = File::open(&path_buf)
            .with_context(|| format!("Failed to open file: {}", path_str))?;

        let metadata = file.metadata()?;
        let len = metadata.len();

        let mmap = if len > 0 {
            // SAFETY: Mmap::map is unsafe because the file could be modified by another process
            // while mapped, potentially causing undefined behavior (e.g., SIGBUS on truncation).
            // For a CLI tool, we assume the user understands this risk when analyzing files.
            Some(unsafe { Mmap::map(&file) }
                .with_context(|| format!("Failed to memory map file: {}", path_str))?)
        } else {
            None
        };

        Ok(Self {
            _file: file,
            mmap,
            path: path_str,
        })
    }

    /// Returns a reference to the underlying byte slice.
    ///
    /// If the file is empty, returns an empty slice.
    pub fn get_contents(&self) -> &[u8] {
        match &self.mmap {
            Some(mmap) => &mmap[..],
            None => &[],
        }
    }

    /// Detects the file type using magic bytes.
    ///
    /// Uses the `infer` crate to determine the MIME type and extension based on the
    /// file's content signature.
    pub fn detect_type(&self) -> Option<String> {
        let contents = self.get_contents();
        if contents.is_empty() {
            return Some("Empty file".to_string());
        }
        infer::get(contents).map(|t| format!("{} ({})", t.mime_type(), t.extension()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use tempfile::NamedTempFile;

    #[test]
    fn test_open_file() -> Result<()> {
        let mut file = NamedTempFile::new()?;
        file.write_all(b"Hello World")?;

        let wrapper = FileWrapper::open(file.path())?;
        assert_eq!(wrapper.get_contents(), b"Hello World");
        Ok(())
    }

    #[test]
    fn test_detect_type_png() -> Result<()> {
        // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
        let png_header = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
        let mut file = NamedTempFile::new()?;
        file.write_all(&png_header)?;

        let wrapper = FileWrapper::open(file.path())?;
        let type_info = wrapper.detect_type();

        assert!(type_info.is_some());
        assert!(type_info.unwrap().contains("image/png"));
        Ok(())
    }

    #[test]
    fn test_empty_file() -> Result<()> {
        let file = NamedTempFile::new()?;
        let wrapper = FileWrapper::open(file.path())?;
        assert_eq!(wrapper.get_contents(), b"");
        assert_eq!(wrapper.detect_type(), Some("Empty file".to_string()));
        Ok(())
    }
}
