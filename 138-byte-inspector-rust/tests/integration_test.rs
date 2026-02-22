#![allow(deprecated)]

use assert_cmd::Command;
use predicates::prelude::*;
use std::io::Write;
use tempfile::NamedTempFile;

#[test]
fn test_help() {
    let mut cmd = Command::cargo_bin("byte-inspector").unwrap();
    cmd.arg("--help")
        .assert()
        .success()
        .stdout(predicate::str::contains("Usage:"));
}

#[test]
fn test_basic_hexdump() -> Result<(), Box<dyn std::error::Error>> {
    let mut file = NamedTempFile::new()?;
    file.write_all(b"Hello World")?;

    let mut cmd = Command::cargo_bin("byte-inspector")?;
    cmd.arg(file.path())
        .assert()
        .success()
        // Check for ASCII representation
        .stdout(predicate::str::contains("Hello World"))
        // Check for hex representation of 'H' (0x48)
        .stdout(predicate::str::contains("48"));

    Ok(())
}

#[test]
fn test_analyze_mode() -> Result<(), Box<dyn std::error::Error>> {
    let mut file = NamedTempFile::new()?;
    // Write enough data to have stats
    file.write_all(b"AAAAABBBBB")?;

    let mut cmd = Command::cargo_bin("byte-inspector")?;
    cmd.arg(file.path())
        .arg("--analyze")
        .assert()
        .success()
        .stdout(predicate::str::contains("Analysis Report"))
        .stdout(predicate::str::contains("Shannon Entropy:"))
        .stdout(predicate::str::contains("Byte Frequency Histogram"));

    Ok(())
}

#[test]
fn test_file_not_found() {
    let mut cmd = Command::cargo_bin("byte-inspector").unwrap();
    cmd.arg("non_existent_file_12345.bin")
        .assert()
        .failure()
        .stderr(predicate::str::contains("File not found"));
}

#[test]
fn test_empty_file() -> Result<(), Box<dyn std::error::Error>> {
    let file = NamedTempFile::new()?;

    let mut cmd = Command::cargo_bin("byte-inspector")?;
    cmd.arg(file.path())
        .assert()
        .success()
        .stdout(predicate::str::contains("Empty file"));

    Ok(())
}
