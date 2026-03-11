use fast_dedup::find_duplicates;
use std::fs::File;
use std::io::Write;
use tempfile::tempdir;

#[test]
fn test_integration_find_duplicates() {
    let dir = tempdir().unwrap();
    let file1 = dir.path().join("a.txt");
    let file2 = dir.path().join("b.txt");

    {
        let mut f1 = File::create(&file1).unwrap();
        write!(f1, "content").unwrap();
        let mut f2 = File::create(&file2).unwrap();
        write!(f2, "content").unwrap();
    }

    let groups = find_duplicates(dir.path()).unwrap();
    assert_eq!(groups.len(), 1);
    assert_eq!(groups[0].files.len(), 2);
}
