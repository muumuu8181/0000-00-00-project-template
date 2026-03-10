use futures::future::BoxFuture;
use std::collections::HashMap;
use std::sync::Arc;
use thiserror::Error;
use tokio::sync::RwLock;
use uuid::Uuid;

pub type Handler<T> = Arc<dyn Fn(T) -> BoxFuture<'static, ()> + Send + Sync + 'static>;

#[derive(Error, Debug)]
pub enum EventEmitterError {
    #[error("Lock error")]
    LockError,
}

pub struct Subscription<T> {
    pub id: Uuid,
    pub pattern: String,
    pub handler: Handler<T>,
    pub once: bool,
}

#[derive(Clone)]
pub struct EventEmitter<T> {
    subscriptions: Arc<RwLock<HashMap<Uuid, Subscription<T>>>>,
}

impl<T> Default for EventEmitter<T>
where
    T: Clone + Send + Sync + 'static,
{
    fn default() -> Self {
        Self::new()
    }
}

impl<T> EventEmitter<T>
where
    T: Clone + Send + Sync + 'static,
{
    pub fn new() -> Self {
        Self {
            subscriptions: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub async fn subscribe(&self, pattern: &str, handler: Handler<T>) -> Uuid {
        let id = Uuid::new_v4();
        let sub = Subscription {
            id,
            pattern: pattern.to_string(),
            handler,
            once: false,
        };
        let mut subs = self.subscriptions.write().await;
        subs.insert(id, sub);
        id
    }

    pub async fn once(&self, pattern: &str, handler: Handler<T>) -> Uuid {
        let id = Uuid::new_v4();
        let sub = Subscription {
            id,
            pattern: pattern.to_string(),
            handler,
            once: true,
        };
        let mut subs = self.subscriptions.write().await;
        subs.insert(id, sub);
        id
    }

    pub async fn unsubscribe(&self, id: Uuid) {
        let mut subs = self.subscriptions.write().await;
        subs.remove(&id);
    }

    pub async fn emit(&self, event_name: &str, payload: T) {
        let mut handlers_to_run = Vec::new();
        let mut needs_write = false;

        {
            let subs = self.subscriptions.read().await;
            for sub in subs.values() {
                if matches_pattern(&sub.pattern, event_name) {
                    if sub.once {
                        needs_write = true;
                        break;
                    }
                    handlers_to_run.push(sub.handler.clone());
                }
            }
        }

        if needs_write {
            handlers_to_run.clear(); // Clear optimistic collection to re-evaluate under write lock
            let mut subs = self.subscriptions.write().await;
            let mut ids_to_remove = Vec::new();

            for sub in subs.values() {
                if matches_pattern(&sub.pattern, event_name) {
                    handlers_to_run.push(sub.handler.clone());
                    if sub.once {
                        ids_to_remove.push(sub.id);
                    }
                }
            }

            for id in ids_to_remove {
                subs.remove(&id);
            }
        }

        for handler in handlers_to_run {
            let payload = payload.clone();
            tokio::spawn(async move {
                handler(payload).await;
            });
        }
    }
}

fn matches_pattern(pattern: &str, event: &str) -> bool {
    let p_parts: Vec<&str> = pattern.split('.').collect();
    let e_parts: Vec<&str> = event.split('.').collect();

    let mut i = 0;
    let mut j = 0;

    while i < p_parts.len() && j < e_parts.len() {
        if p_parts[i] == "#" {
            return true;
        }
        if p_parts[i] != "*" && p_parts[i] != e_parts[j] {
            return false;
        }
        i += 1;
        j += 1;
    }

    // Case 1: Both finished.
    if i == p_parts.len() && j == e_parts.len() {
        return true;
    }

    // Case 2: Pattern has more (must be #).
    if i < p_parts.len() && p_parts[i] == "#" {
        return true;
    }

    false
}
