# Architecture

This document describes the design and implementation of the `rate-limiter-py` library.

## Core Concepts

The library provides an asynchronous rate limiting mechanism. It uses a `Dict[str, State]` structure to maintain independent rate limit states for different keys (e.g., user IDs, IP addresses).

Each algorithm implements a common interface with an asynchronous `acquire(key: str) -> bool` method.

### Thread Safety

All state modifications are protected by `asyncio.Lock` to ensure thread safety when running in concurrent coroutines. Each key's state access is atomic.

## Algorithms

### 1. Token Bucket

The Token Bucket algorithm is used for smoothing out bursts of traffic.

**Configuration:**
- `capacity`: Maximum number of tokens the bucket can hold.
- `refill_rate`: Rate at which tokens are added to the bucket (tokens per second).

**State:**
- `tokens`: Current number of tokens (float).
- `last_updated`: Timestamp of the last refill.

**Logic:**
1. Calculate time elapsed since `last_updated`.
2. Add `elapsed * refill_rate` to `tokens`.
3. Cap `tokens` at `capacity`.
4. If `tokens >= 1`, consume 1 token and return `True`.
5. Otherwise, return `False`.

**Complexity:**
- Time: O(1)
- Space: O(1) per key.

### 2. Sliding Window (Log)

The Sliding Window algorithm provides a smooth rate limit by tracking the timestamps of each request within the window.

**Configuration:**
- `limit`: Maximum number of requests allowed in the window.
- `window_seconds`: Duration of the sliding window in seconds.

**State:**
- `timestamps`: A deque (double-ended queue) storing timestamps of successful requests.

**Logic:**
1. Remove timestamps from the left of the deque that are older than `now - window_seconds`.
2. Check if the number of remaining timestamps is less than `limit`.
3. If yes, append `now` to the deque and return `True`.
4. Otherwise, return `False`.

**Complexity:**
- Time: Amortized O(1). Worst case O(N) where N is `limit` (when clearing many expired entries).
- Space: O(N) per key, where N is `limit`.

### 3. Fixed Window

The Fixed Window algorithm resets the counter at fixed intervals. It is memory efficient but can allow twice the rate limit at the boundary of windows.

**Configuration:**
- `limit`: Maximum number of requests allowed in the window.
- `window_seconds`: Duration of the fixed window in seconds.

**State:**
- `count`: Number of requests in the current window.
- `window_start`: Timestamp when the current window started.

**Logic:**
1. Check if `now >= window_start + window_seconds`.
2. If yes, reset `count` to 0 and update `window_start` to `now`.
3. Check if `count < limit`.
4. If yes, increment `count` and return `True`.
5. Otherwise, return `False`.

**Complexity:**
- Time: O(1)
- Space: O(1) per key.

## Extensibility

The library is designed with abstract base classes to allow future implementation of other storage backends (e.g., Redis) although the current implementation uses in-memory dictionaries.
