# Architecture

This document describes the internal design and algorithms used in the Go State Machine library.

## Design Overview

The library implements a generic Finite State Machine (FSM) using Go generics (`[S comparable, E comparable]`). It is designed to be lightweight, thread-safe, and easy to use.

### Core Components

1.  **StateMachine**: The central struct managing the current state and transitions.
    *   `current S`: The current state of the machine.
    *   `initial S`: The initial state (for reference or reset).
    *   `transitions map[S]map[E]*Transition[S, E]`: A nested map storing transitions. The outer map key is the *From* state, and the inner map key is the *Event*. This allows for O(1) average time complexity for transition lookup.
    *   `lock sync.RWMutex`: A reader/writer mutex ensuring thread safety.

2.  **Transition**: A struct representing a single state change.
    *   `From S`: The source state.
    *   `Event E`: The triggering event.
    *   `To S`: The destination state.
    *   `Guard Guard[S, E]`: A function that must return `true` for the transition to proceed.
    *   `Action Action[S, E]`: A function executed during the transition. If it returns an error, the transition is aborted.

### Algorithms

#### Transition Lookup
The transition lookup is a two-step map access:
1.  Retrieve the map of transitions for the `current` state.
2.  Retrieve the specific transition for the given `event`.

Complexity: **O(1)** (average case for Go maps).

#### Firing an Event (`Fire`)
1.  Acquire `lock` (Write Lock).
2.  Perform Transition Lookup. If not found, return `ErrNoTransition`.
3.  **Guard Check**: If a guard function is present, execute it. If it returns `false`, return `ErrGuardFailed`.
4.  **Action Execution**: If an action function is present, execute it. If it returns an error, return the error and abort the state change.
5.  **State Update**: Update `current` state to `To` state.
6.  Release `lock`.

#### Graph Export (`ToGraphviz`)
1.  Acquire `lock` (Read Lock).
2.  Iterate through all transitions.
3.  Format each transition as a DOT edge: `"From" -> "To" [label="Event"];`.
4.  Sort transitions by From/Event/To string representation to ensure deterministic output.
5.  Release `lock`.

### Thread Safety

All public methods that access or modify the state (`Fire`, `Current`, `AddTransition`, `SetInitial`, `ToGraphviz`) are protected by a `sync.RWMutex`.
- `Fire`, `AddTransition`, `SetInitial` use `Lock()` (Write).
- `Current`, `ToGraphviz`, `CanFire` use `RLock()` (Read).

This ensures that concurrent event firing or state queries are safe, preventing race conditions.

**Important**: The `Fire` method holds the write lock while executing guards and actions. This prevents state changes from other goroutines during the transition. However, it also means that guards and actions **must not** call methods on the same FSM instance (re-entrancy), as this will cause a deadlock.
