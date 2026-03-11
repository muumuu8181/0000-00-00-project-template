# Architecture

This document describes the internal structure of `cli-progress-rust`.

## Components

The library is built around a few core components:

```ascii
+-------------------+       +-------------------+
|   ProgressBar     | <---> |   ProgressState   |
+-------------------+       +-------------------+
        ^                           ^
        |                           |
        v                           v
+-------------------+       +-------------------+
|    MultiBar       |       |   ProgressStyle   |
+-------------------+       +-------------------+
        |
        v
+-------------------+
|      Draw         |
+-------------------+
```

### Components Description

- **ProgressBar**: The main public interface. It wraps `ProgressState` and `ProgressStyle` in `Arc<Mutex<...>>` to allow safe concurrent access. It handles logic updates (`inc`, `set_position`).
- **ProgressState**: A pure data struct holding the current progress (`pos`), total length (`len`), start time, and message.
- **ProgressStyle**: Defines the visual appearance (characters, colors, template).
- **MultiBar**: Manages a collection of `ProgressBar` instances. It handles the main draw loop in a blocking manner (`join`) to ensure thread-safe and flicker-free rendering of multiple bars.
- **Draw**: A helper module responsible for formatting the progress string based on state and style. It uses `crossterm` for terminal manipulation.
- **Eta**: Calculates estimated time remaining based on elapsed time and current progress.

## Flow

1.  **Initialization**: User creates a `ProgressBar` or `MultiBar`.
2.  **Updates**: User calls `inc()` or `set_position()` from any thread.
3.  **State Update**: `ProgressBar` locks the state, updates it, and releases the lock.
4.  **Drawing**:
    -   **Single Bar**: `ProgressBar` immediately formats the string and writes to stdout (clearing the current line).
    -   **Multi Bar**: `MultiBar::join()` starts a loop. In each iteration, it locks the list of bars, collects their formatted strings, and redraws all lines, handling cursor movement to overwrite previous frames.

## Design Decisions

-   **Thread Safety**: `Arc<Mutex<...>>` is used for shared state. This allows multiple threads to update the same bar or multiple bars without data races.
-   **Blocking Draw Loop**: `MultiBar` uses a blocking `join` method for simplicity and robustness. This ensures the main thread keeps the process alive while background threads do the work.
-   **Crossterm**: Chosen for cross-platform terminal manipulation.
