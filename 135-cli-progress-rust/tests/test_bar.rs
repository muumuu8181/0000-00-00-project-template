use cli_progress_rust::bar::ProgressBar;

#[test]
fn test_bar_increment() {
    let pb = ProgressBar::new(100);
    assert_eq!(pb.position(), 0);
    pb.inc(10);
    assert_eq!(pb.position(), 10);
    pb.inc(50);
    assert_eq!(pb.position(), 60);
}

#[test]
fn test_bar_finish() {
    let pb = ProgressBar::new(100);
    pb.finish();
    assert_eq!(pb.position(), 100);
    assert!(pb.is_finished());
}

#[test]
fn test_bar_message() {
    let pb = ProgressBar::new(100);
    pb.set_message("Processing...");
    assert_eq!(pb.message(), "Processing...");
    pb.finish_with_message("Done!");
    assert_eq!(pb.message(), "Done!");
}
