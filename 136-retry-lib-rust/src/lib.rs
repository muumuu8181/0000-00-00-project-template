//! # Retry Library
//!
//! `retry_lib` is a flexible retry library for Rust, supporting both synchronous and asynchronous operations.
//! It provides configurable backoff strategies (constant, exponential), jitter, and custom retry predicates.
//!
//! ## Features
//!
//! - **Asynchronous Support**: Built with `tokio` for async operations.
//! - **Synchronous Support**: Blocking retry logic for sync contexts.
//! - **Backoff Strategies**: Constant and Exponential backoff.
//! - **Jitter**: Full Jitter support to prevent thundering herd problems.
//! - **Custom Predicates**: Retry based on specific error types or conditions.
//! - **Builder Pattern**: Easy configuration via `RetryConfigBuilder`.
//!
//! ## Example
//!
//! ```rust
//! use retry_lib::{RetryConfigBuilder, retry};
//! use std::time::Duration;
//!
//! # async fn example() {
//! let config = RetryConfigBuilder::new()
//!     .max_retries(3)
//!     .exponential_backoff(Duration::from_millis(100), Some(Duration::from_secs(1)), 2)
//!     .jitter(true)
//!     .build();
//!
//! let result = retry(&config, || async {
//!     // Your async operation here
//!     Ok::<_, &str>("success")
//! }, |_| true).await;
//! # }
//! ```

pub mod backoff;
pub mod config;
pub mod jitter;
pub mod retry_async;
pub mod retry_sync;

pub use backoff::BackoffStrategy;
pub use config::{RetryConfig, RetryConfigBuilder};
pub use jitter::apply_full_jitter;
pub use retry_async::{retry, retry_all_errors};
pub use retry_sync::{retry_sync, retry_sync_all_errors};
