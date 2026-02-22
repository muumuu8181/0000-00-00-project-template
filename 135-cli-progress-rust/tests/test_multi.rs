use cli_progress_rust::multi::MultiBar;
use std::thread;
use std::time::Duration;

#[test]
fn test_multi_bar_join() {
    let mb = MultiBar::new();
    let pb1 = mb.add(10);
    let pb2 = mb.add(20);

    let pb1_clone = pb1.clone();
    let pb2_clone = pb2.clone();

    let t1 = thread::spawn(move || {
        for _ in 0..10 {
            pb1_clone.inc(1);
            thread::sleep(Duration::from_millis(1));
        }
        pb1_clone.finish();
    });

    let t2 = thread::spawn(move || {
        for _ in 0..20 {
            pb2_clone.inc(1);
            thread::sleep(Duration::from_millis(1));
        }
        pb2_clone.finish();
    });

    t1.join().unwrap();
    t2.join().unwrap();

    // At this point bars are finished.
    // mb.join() should detect this and return.
    // We run it to ensure no panics.
    // Note: This will write to stdout which is captured by cargo test.
    mb.join().unwrap();

    assert!(pb1.is_finished());
    assert!(pb2.is_finished());
}
