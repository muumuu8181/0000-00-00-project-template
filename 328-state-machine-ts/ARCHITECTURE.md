# Architecture

This document describes the internal architecture of the `328-state-machine-ts` library.

## Core Concepts

The library revolves around a central `StateMachine` class that maintains the current state and context. It processes events based on a configuration object provided during initialization.

### Data Structures

1.  **StateMachine**: The main class instance.
    -   `currentState`: Stores the current status (string).
    -   `currentContext`: Stores the extended state (object).
    -   `config`: The immutable configuration defining states, transitions, guards, and actions.
    -   `listeners`: A set of callback functions for subscriptions.

2.  **MachineConfig**: The definition of the state machine.
    -   `initial`: The starting state.
    -   `context`: The initial data payload.
    -   `states`: A dictionary mapping state names (status) to `StateNode` definitions.

3.  **StateNode**: Defines behavior for a specific state.
    -   `on`: A dictionary mapping event types to `Transition` definitions.
    -   `entry`: Actions to run when entering the state.
    -   `exit`: Actions to run when exiting the state.

4.  **Transition**: Defines what happens when an event occurs.
    -   `target`: The destination state (optional). If omitted, it's an internal transition.
    -   `guards`: Predicates that must return true for the transition to occur.
    -   `actions`: Side effects to execute during the transition.

### Algorithm: Event Processing

When `machine.send(event)` is called:

1.  **Lookup**: The machine retrieves the configuration for the `currentState`.
2.  **Match**: It looks for a transition definition corresponding to `event.type` in the `on` property.
3.  **Guard Evaluation**: If transitions are found (can be an array), it iterates through them. For each transition, it executes all `guards`.
    -   If any guard returns `false`, the transition is skipped.
    -   The first transition where all guards return `true` is selected.
4.  **Execution**:
    -   **Exit Actions**: If `target` is defined and different from source, execute `exit` actions of the current state.
    -   **Transition Actions**: Execute actions defined on the transition itself.
    -   **State Update**: Update `currentState` to `target`.
    -   **Entry Actions**: If state changed, execute `entry` actions of the new state.
    -   **Notification**: Notify all subscribers with the new state snapshot.

### Type Safety

Generics `<C, E, S>` are used throughout the codebase to ensure type safety.
-   `C`: Context type.
-   `E`: Event union type (discriminated by `type`).
-   `S`: State union type (discriminated by `status`).

This allows TypeScript to infer valid event types for transitions and valid status strings for targets.

### DOT Export

The `toDot` function traverses the `MachineConfig` object.
-   It creates a node for each state in the `states` map.
-   It creates edges for each transition in the `on` map.
-   It labels edges with the event type.
