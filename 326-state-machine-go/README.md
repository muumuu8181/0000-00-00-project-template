# Go State Machine

A simple, thread-safe, generic Finite State Machine (FSM) implementation in Go.

## Overview

This library provides a flexible FSM that supports:
- **Generics**: Type-safe states and events (any `comparable` type).
- **Guards**: Conditional transitions based on context and arguments.
- **Actions**: Side effects executed during transitions.
- **Context Support**: `context.Context` propagation.
- **Thread Safety**: Safe for concurrent use via `sync.RWMutex`.
- **Visualization**: Export to Graphviz DOT format.

## Installation

```bash
go get github.com/example/326-state-machine-go
```

## Usage

```go
package main

import (
	"context"
	"fmt"
	"log"

	fsm "github.com/example/326-state-machine-go/src"
)

type State string
type Event string

const (
	StateIdle    State = "Idle"
	StateWorking State = "Working"
	EventStart   Event = "Start"
	EventStop    Event = "Stop"
)

func main() {
	// Initialize FSM
	machine := fsm.New[State, Event](StateIdle)

	// Define Guard
	checkPower := func(ctx context.Context, e Event, args ...any) bool {
		return true // Simulate power check
	}

	// Define Action
	logTransition := func(ctx context.Context, e Event, args ...any) error {
		fmt.Printf("Transitioning on event %v\n", e)
		return nil
	}

	// Add Transitions
	machine.AddTransition(StateIdle, EventStart, StateWorking, checkPower, logTransition)
	machine.AddTransition(StateWorking, EventStop, StateIdle, nil, nil)

	// Fire Event
	ctx := context.Background()
	if err := machine.Fire(ctx, EventStart); err != nil {
		log.Fatalf("Error firing event: %v", err)
	}

	fmt.Printf("Current State: %v\n", machine.Current())

	// Export to DOT
	fmt.Println(machine.ToGraphviz())
}
```

## API

### `New[S, E](initial S) *StateMachine[S, E]`
Creates a new FSM with the given initial state.

### `func (fsm *StateMachine[S, E]) AddTransition(from S, event E, to S, guard Guard[S, E], action Action[S, E])`
Adds a transition. If a transition already exists for `from` and `event`, it is overwritten.

- **Guard**: Optional function `func(ctx, event, args...) bool`. If it returns `false`, the transition is blocked.
- **Action**: Optional function `func(ctx, event, args...) error`. If it returns an error, the transition is aborted and the state remains unchanged.

### `func (fsm *StateMachine[S, E]) Fire(ctx context.Context, event E, args ...any) error`
Triggers an event. Returns error if:
- No transition is defined.
- Guard fails.
- Action fails.

**Note on Thread Safety**: `Fire` holds a lock during execution, including the execution of guards and actions. Do not call `Fire` or other FSM methods from within a guard or action, as this will result in a deadlock.

### `func (fsm *StateMachine[S, E]) Current() S`
Returns the current state.

### `func (fsm *StateMachine[S, E]) SetInitial(state S)`
Resets the FSM to the specified state.

### `func (fsm *StateMachine[S, E]) ToGraphviz() string`
Returns a DOT graph representation of the FSM.

## License

MIT
