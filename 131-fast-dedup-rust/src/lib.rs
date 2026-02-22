use rayon::prelude::*;
use std::collections::HashMap;
use std::fs::File;
use std::io::{self, BufReader, Read};
use std::path::{Path, PathBuf};
use walkdir::WalkDir;
use xxhash_rust::xxh3::Xxh3;

/// Represents a group of duplicate files.
#[derive(Debug, Clone)]
pub struct DuplicateGroup {
    /// The xxHash3 hash of the file content.
    pub hash: u64,
    /// The size of the files in bytes.
    pub size: u64,
    /// The list of file paths that are duplicates.
    pub files: Vec<PathBuf>,
}

/// Computes the xxHash3 hash of a file using streaming to avoid loading large files into memory.
fn compute_hash(path: &Path) -> io::Result<u64> {
    let file = File::open(path)?;
    let mut reader = BufReader::new(file);
    let mut hasher = Xxh3::new();
    let mut buffer = [0u8; 8192];

    loop {
        let count = reader.read(&mut buffer)?;
        if count == 0 {
            break;
        }
        hasher.update(&buffer[..count]);
    }

    Ok(hasher.digest())
}

/// Finds duplicate files in the given directory.
///
/// This function:
/// 1. Recursively walks the directory to find all files.
/// 2. Groups files by size.
/// 3. Filters out unique sizes (optimization).
/// 4. Computes hashes for the remaining files in parallel.
/// 5. Groups files by hash to find duplicates.
///
/// Returns a Result containing a Vector of DuplicateGroups.
/// Files that cannot be read are skipped.
pub fn find_duplicates<P: AsRef<Path>>(dir: P) -> io::Result<Vec<DuplicateGroup>> {
    let dir = dir.as_ref();
    if !dir.exists() {
        return Err(io::Error::new(
            io::ErrorKind::NotFound,
            format!("Directory not found: {:?}", dir),
        ));
    }

    // Phase 1: Walk directory and group by size
    // We use a standard HashMap here because walkdir is sequential.
    // We could parallelize walking, but walkdir is fast enough usually.
    let mut size_map: HashMap<u64, Vec<PathBuf>> = HashMap::new();

    for entry in WalkDir::new(dir).into_iter().filter_map(|e| e.ok()) {
        if !entry.file_type().is_file() {
            continue;
        }

        // We handle metadata errors by skipping
        if let Ok(metadata) = entry.metadata() {
            let size = metadata.len();
            if size > 0 {
                size_map
                    .entry(size)
                    .or_default()
                    .push(entry.path().to_path_buf());
            }
        }
    }

    // Phase 2: Filter unique sizes
    // Only keep sizes that have more than 1 file
    let candidates: Vec<(u64, Vec<PathBuf>)> = size_map
        .into_iter()
        .filter(|(_, files)| files.len() > 1)
        .collect();

    // Phase 3: Parallel hash computation
    // Flatten candidates to a list of (size, path) for parallel processing
    let files_to_hash: Vec<(u64, PathBuf)> = candidates
        .into_iter()
        .flat_map(|(size, paths)| paths.into_iter().map(move |p| (size, p)))
        .collect();

    // Use rayon to compute hashes in parallel
    let hashed_files: Vec<(u64, u64, PathBuf)> = files_to_hash
        .into_par_iter()
        .filter_map(|(size, path)| {
            match compute_hash(&path) {
                Ok(hash) => Some((hash, size, path)),
                Err(_) => None, // Skip files we can't read
            }
        })
        .collect();

    // Phase 4: Group by hash
    let mut hash_map: HashMap<(u64, u64), Vec<PathBuf>> = HashMap::new();

    for (hash, size, path) in hashed_files {
        hash_map.entry((hash, size)).or_default().push(path);
    }

    let mut duplicates = Vec::new();
    for ((hash, size), files) in hash_map {
        if files.len() > 1 {
            duplicates.push(DuplicateGroup { hash, size, files });
        }
    }

    Ok(duplicates)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs::File;
    use std::io::Write;
    use tempfile::tempdir;

    #[test]
    fn test_compute_hash() {
        let dir = tempdir().unwrap();
        let file_path = dir.path().join("test.txt");
        let mut file = File::create(&file_path).unwrap();
        write!(file, "hello world").unwrap();

        let hash = compute_hash(&file_path).unwrap();
        assert_ne!(hash, 0);

        let hash2 = compute_hash(&file_path).unwrap();
        assert_eq!(hash, hash2);
    }

    #[test]
    fn test_find_duplicates() {
        let dir = tempdir().unwrap();

        // Create duplicate files
        let file1 = dir.path().join("file1.txt");
        let file2 = dir.path().join("file2.txt");
        let file3 = dir.path().join("file3.txt"); // Unique
        let file4 = dir.path().join("sub").join("file4.txt"); // Duplicate in subdir

        std::fs::create_dir(dir.path().join("sub")).unwrap();

        {
            let mut f1 = File::create(&file1).unwrap();
            write!(f1, "duplicate content").unwrap();
            let mut f2 = File::create(&file2).unwrap();
            write!(f2, "duplicate content").unwrap();
            let mut f4 = File::create(&file4).unwrap();
            write!(f4, "duplicate content").unwrap();

            let mut f3 = File::create(&file3).unwrap();
            write!(f3, "unique content").unwrap();
        }

        let duplicates = find_duplicates(dir.path()).unwrap();

        assert_eq!(duplicates.len(), 1);
        assert_eq!(duplicates[0].files.len(), 3);

        // Check if paths are present (ignoring order)
        let found_paths: Vec<PathBuf> = duplicates[0].files.iter().cloned().collect();
        assert!(found_paths.contains(&file1));
        assert!(found_paths.contains(&file2));
        assert!(found_paths.contains(&file4));
        assert!(!found_paths.contains(&file3));
    }

    #[test]
    fn test_empty_directory() {
        let dir = tempdir().unwrap();
        let duplicates = find_duplicates(dir.path()).unwrap();
        assert!(duplicates.is_empty());
    }

    #[test]
    fn test_unique_files() {
        let dir = tempdir().unwrap();
        let file1 = dir.path().join("1.txt");
        let file2 = dir.path().join("2.txt");

        File::create(&file1).unwrap().write_all(b"a").unwrap();
        File::create(&file2).unwrap().write_all(b"b").unwrap();

        let duplicates = find_duplicates(dir.path()).unwrap();
        assert!(duplicates.is_empty());
    }

    #[test]
    fn test_same_size_different_content() {
        let dir = tempdir().unwrap();
        let file1 = dir.path().join("1.txt");
        let file2 = dir.path().join("2.txt");

        File::create(&file1).unwrap().write_all(b"abc").unwrap(); // 3 bytes
        File::create(&file2).unwrap().write_all(b"xyz").unwrap(); // 3 bytes

        let duplicates = find_duplicates(dir.path()).unwrap();
        assert!(duplicates.is_empty());
    }
}
