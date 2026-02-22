use retry_lib::{retry, retry_all_errors, retry_sync, retry_sync_all_errors, RetryConfigBuilder};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::time::Instant;

#[test]
fn test_sync_integration_success() {
    let config = RetryConfigBuilder::new()
        .max_retries(3)
        .constant_backoff(Duration::from_millis(10))
        .build();

    let counter = Arc::new(Mutex::new(0));
    let counter_clone = counter.clone();

    let result = retry_sync_all_errors(&config, move || {
        let mut c = counter_clone.lock().unwrap();
        *c += 1;
        if *c < 3 {
            Err("error")
        } else {
            Ok("success")
        }
    });

    assert_eq!(result, Ok("success"));
    assert_eq!(*counter.lock().unwrap(), 3);
}

#[tokio::test]
async fn test_async_integration_success() {
    let config = RetryConfigBuilder::new()
        .max_retries(3)
        .constant_backoff(Duration::from_millis(10))
        .build();

    let counter = Arc::new(Mutex::new(0));
    let counter_clone = counter.clone();

    let result = retry_all_errors(&config, || async {
        let mut c = counter_clone.lock().unwrap();
        *c += 1;
        if *c < 3 {
            Err("error")
        } else {
            Ok("success")
        }
    })
    .await;

    assert_eq!(result, Ok("success"));
    assert_eq!(*counter.lock().unwrap(), 3);
}

#[tokio::test]
async fn test_async_integration_failure() {
    let config = RetryConfigBuilder::new()
        .max_retries(2)
        .constant_backoff(Duration::from_millis(10))
        .build();

    let counter = Arc::new(Mutex::new(0));
    let counter_clone = counter.clone();

    let start = Instant::now();
    let result: Result<&str, &str> = retry_all_errors(&config, || async {
        let mut c = counter_clone.lock().unwrap();
        *c += 1;
        Err("fail")
    })
    .await;
    let duration = start.elapsed();

    assert_eq!(result, Err("fail"));
    assert_eq!(*counter.lock().unwrap(), 3); // 1 initial + 2 retries

    // 2 retries * 10ms = 20ms minimum delay
    assert!(duration >= Duration::from_millis(20));
}

#[test]
fn test_sync_integration_predicate() {
    let config = RetryConfigBuilder::new().max_retries(5).build();

    let counter = Arc::new(Mutex::new(0));
    let counter_clone = counter.clone();

    // Fail with "retryable" twice, then "fatal"
    let result: Result<(), &str> = retry_sync(
        &config,
        move || {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            if *c <= 2 {
                Err("retryable")
            } else {
                Err("fatal")
            }
        },
        |e| *e == "retryable",
    );

    assert_eq!(result, Err("fatal"));
    assert_eq!(*counter.lock().unwrap(), 3);
}

#[tokio::test]
async fn test_async_integration_predicate() {
    let config = RetryConfigBuilder::new().max_retries(5).build();

    let counter = Arc::new(Mutex::new(0));
    let counter_clone = counter.clone();

    // Fail with "retryable" twice, then "fatal"
    let result: Result<(), &str> = retry(
        &config,
        || async {
            let mut c = counter_clone.lock().unwrap();
            *c += 1;
            if *c <= 2 {
                Err("retryable")
            } else {
                Err("fatal")
            }
        },
        |e| *e == "retryable",
    )
    .await;

    assert_eq!(result, Err("fatal"));
    assert_eq!(*counter.lock().unwrap(), 3);
}
