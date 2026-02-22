use circuit_breaker_rust::{CircuitBreaker, Config, Error, State};
use std::time::Duration;
use tokio::time::sleep;

#[tokio::test]
async fn test_success_path() {
    let config = Config::default();
    let cb = CircuitBreaker::new(config);

    let result = cb.call(|| async { Ok::<_, ()>("success") }).await;
    assert!(result.is_ok());
    if let State::Closed(count) = cb.state() {
        assert_eq!(count, 0);
    } else {
        panic!("Should be closed");
    }
}

#[tokio::test]
async fn test_failure_threshold() {
    let config = Config {
        failure_threshold: 2,
        ..Default::default()
    };
    let cb = CircuitBreaker::new(config);

    // First failure
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;
    if let State::Closed(count) = cb.state() {
        assert_eq!(count, 1);
    } else {
        panic!("Should be closed with 1 failure");
    }

    // Second failure - should open
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;
    if let State::Open(_) = cb.state() {
        // ok
    } else {
        panic!("Should be open");
    }
}

#[tokio::test]
async fn test_open_rejection() {
    let config = Config {
        failure_threshold: 1,
        reset_timeout: Duration::from_millis(100),
        ..Default::default()
    };
    let cb = CircuitBreaker::new(config);

    // Open it
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;

    // Try call immediately
    let result = cb.call(|| async { Ok::<_, ()>("success") }).await;
    match result {
        Err(Error::CircuitOpen) => (), // expected
        _ => panic!("Should return CircuitOpen, got {:?}", result),
    }
}

#[tokio::test]
async fn test_half_open_recovery() {
    let config = Config {
        failure_threshold: 1,
        reset_timeout: Duration::from_millis(100),
        success_threshold: 2,
    };
    let cb = CircuitBreaker::new(config);

    // Open it
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;

    // Wait for timeout
    sleep(Duration::from_millis(150)).await;

    // Should be able to call now (transitions to HalfOpen internally)
    // First success -> HalfOpen(1, 0) (in-flight reset after call)
    let result = cb.call(|| async { Ok::<_, ()>("success") }).await;
    assert!(result.is_ok());

    match cb.state() {
        State::HalfOpen(successes, in_flight) => {
            assert_eq!(successes, 1);
            assert_eq!(in_flight, 0);
        }
        s => panic!("Should be HalfOpen(1, 0), got {:?}", s),
    }

    // Second success -> Closed
    let result = cb.call(|| async { Ok::<_, ()>("success") }).await;
    assert!(result.is_ok());

    match cb.state() {
        State::Closed(count) => assert_eq!(count, 0),
        s => panic!("Should be Closed, got {:?}", s),
    }
}

#[tokio::test]
async fn test_half_open_failure() {
    let config = Config {
        failure_threshold: 1,
        reset_timeout: Duration::from_millis(100),
        success_threshold: 1,
    };
    let cb = CircuitBreaker::new(config);

    // Open it
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;

    // Wait
    sleep(Duration::from_millis(150)).await;

    // Fail in HalfOpen
    let result = cb.call(|| async { Err::<(), _>("fail") }).await;
    assert!(matches!(result, Err(Error::Inner(_))));

    // Should be Open again
    match cb.state() {
        State::Open(_) => (),
        s => panic!("Should be Open again, got {:?}", s),
    }
}

#[tokio::test]
async fn test_concurrency() {
    let config = Config {
        failure_threshold: 50,
        reset_timeout: Duration::from_secs(10),
        success_threshold: 1,
    };
    let cb = CircuitBreaker::new(config);
    let mut handles = vec![];

    // Spawn 100 tasks doing successful calls
    for _ in 0..100 {
        let cb_clone = cb.clone();
        handles.push(tokio::spawn(async move {
            cb_clone.call(|| async { Ok::<_, ()>("success") }).await
        }));
    }

    for h in handles {
        let res = h.await.unwrap();
        assert!(res.is_ok());
    }

    match cb.state() {
        State::Closed(count) => assert_eq!(count, 0),
        s => panic!("Should remain Closed(0), got {:?}", s),
    }
}

#[tokio::test]
async fn test_half_open_concurrency_limit() {
    let config = Config {
        failure_threshold: 1,
        reset_timeout: Duration::from_millis(100),
        success_threshold: 2,
    };
    let cb = CircuitBreaker::new(config);

    // Open it
    let _ = cb.call(|| async { Err::<(), _>("fail") }).await;
    sleep(Duration::from_millis(150)).await;

    // First call enters HalfOpen and sleeps
    let cb_clone = cb.clone();
    let handle1 = tokio::spawn(async move {
        cb_clone
            .call(|| async {
                sleep(Duration::from_millis(50)).await;
                Ok::<_, ()>("success")
            })
            .await
    });

    // Give handle1 time to acquire the probe
    sleep(Duration::from_millis(10)).await;

    // Check state: Should be HalfOpen(0, 1)
    match cb.state() {
        State::HalfOpen(s, i) => {
            assert_eq!(s, 0);
            assert_eq!(i, 1);
        }
        s => panic!("Should be HalfOpen(0, 1), got {:?}", s),
    }

    // Second call should fail immediately with CircuitOpen
    let result = cb.call(|| async { Ok::<_, ()>("success") }).await;
    match result {
        Err(Error::CircuitOpen) => (),
        _ => panic!("Should be rejected in HalfOpen, got {:?}", result),
    }

    // Wait for handle1 to finish
    let _ = handle1.await.unwrap();

    // Now state should be HalfOpen(1, 0)
    match cb.state() {
        State::HalfOpen(s, i) => {
            assert_eq!(s, 1);
            assert_eq!(i, 0);
        }
        s => panic!("Should be HalfOpen(1, 0), got {:?}", s),
    }
}
