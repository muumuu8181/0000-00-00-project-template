use event_emitter_rust::{EventEmitter, Handler};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::sync::Notify;

#[tokio::test]
async fn test_basic_subscription() {
    let emitter = EventEmitter::<String>::new();
    let received = Arc::new(Mutex::new(Vec::new()));
    let received_clone = received.clone();
    let notify = Arc::new(Notify::new());
    let notify_clone = notify.clone();

    let handler: Handler<String> = Arc::new(move |payload| {
        let received = received_clone.clone();
        let notify = notify_clone.clone();
        Box::pin(async move {
            received.lock().unwrap().push(payload);
            notify.notify_one();
        })
    });

    emitter.subscribe("test.event", handler).await;
    emitter.emit("test.event", "hello".to_string()).await;

    notify.notified().await;
    let r = received.lock().unwrap();
    assert_eq!(r.len(), 1);
    assert_eq!(r[0], "hello");
}

#[tokio::test]
async fn test_wildcard() {
    let emitter = EventEmitter::<String>::new();
    let received = Arc::new(Mutex::new(Vec::new()));
    let received_clone = received.clone();
    let notify = Arc::new(Notify::new());
    let notify_clone = notify.clone();

    let handler: Handler<String> = Arc::new(move |payload| {
        let received = received_clone.clone();
        let notify = notify_clone.clone();
        Box::pin(async move {
            received.lock().unwrap().push(payload);
            notify.notify_one();
        })
    });

    emitter.subscribe("user.*", handler).await;
    emitter.emit("user.created", "user1".to_string()).await;

    notify.notified().await;
    let r = received.lock().unwrap();
    assert_eq!(r.len(), 1);
    assert_eq!(r[0], "user1");
}

#[tokio::test]
async fn test_hash_wildcard() {
    let emitter = EventEmitter::<String>::new();
    let notify = Arc::new(Notify::new());
    let notify_clone = notify.clone();

    let handler: Handler<String> = Arc::new(move |_| {
        let notify = notify_clone.clone();
        Box::pin(async move {
            notify.notify_one();
        })
    });

    emitter.subscribe("user.#", handler).await;
    emitter.emit("user.foo.bar", "test".to_string()).await;

    notify.notified().await;
}

#[tokio::test]
async fn test_once() {
    let emitter = EventEmitter::<i32>::new();
    let count = Arc::new(Mutex::new(0));
    let count_clone = count.clone();
    let notify = Arc::new(Notify::new());
    let notify_clone = notify.clone();

    let handler: Handler<i32> = Arc::new(move |_| {
        let count = count_clone.clone();
        let notify = notify_clone.clone();
        Box::pin(async move {
            *count.lock().unwrap() += 1;
            notify.notify_one();
        })
    });

    emitter.once("event", handler).await;
    emitter.emit("event", 1).await;
    notify.notified().await;

    // Emit again, should not trigger
    emitter.emit("event", 2).await;

    // Give it a moment to NOT happen
    tokio::time::sleep(Duration::from_millis(50)).await;

    assert_eq!(*count.lock().unwrap(), 1);
}

#[tokio::test]
async fn test_unsubscribe() {
    let emitter = EventEmitter::<()>::new();
    let count = Arc::new(Mutex::new(0));
    let count_clone = count.clone();

    let handler: Handler<()> = Arc::new(move |_| {
        let count = count_clone.clone();
        Box::pin(async move {
            *count.lock().unwrap() += 1;
        })
    });

    let id = emitter.subscribe("event", handler).await;
    emitter.unsubscribe(id).await;
    emitter.emit("event", ()).await;

    tokio::time::sleep(Duration::from_millis(50)).await;
    assert_eq!(*count.lock().unwrap(), 0);
}

#[tokio::test]
async fn test_async_concurrency() {
    let emitter = EventEmitter::<usize>::new();
    let count = Arc::new(Mutex::new(0));
    let count_clone = count.clone();
    let (tx, mut rx) = tokio::sync::mpsc::channel(100);

    let handler: Handler<usize> = Arc::new(move |payload| {
        let count = count_clone.clone();
        let tx = tx.clone();
        Box::pin(async move {
            tokio::time::sleep(Duration::from_millis(10)).await;
            {
                let mut c = count.lock().unwrap();
                *c += payload;
            }
            let _ = tx.send(()).await;
        })
    });

    emitter.subscribe("event", handler).await;

    let mut handles = vec![];
    for _ in 0..10 {
        let e = emitter.clone();
        handles.push(tokio::spawn(async move {
            e.emit("event", 1).await;
        }));
    }

    for h in handles {
        h.await.unwrap();
    }

    // Wait for 10 executions
    for _ in 0..10 {
        rx.recv().await;
    }

    assert_eq!(*count.lock().unwrap(), 10);
}
