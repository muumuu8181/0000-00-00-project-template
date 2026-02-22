use thiserror::Error;

#[derive(Debug, Error)]
pub enum Error<E> {
    #[error("Circuit breaker is open")]
    CircuitOpen,
    #[error(transparent)]
    Inner(E),
}
