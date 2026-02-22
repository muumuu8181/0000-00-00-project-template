package fsm

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strings"
	"sync"
)

var (
	// ErrNoTransition is returned when no transition is defined for the current state and event.
	ErrNoTransition = errors.New("no transition defined")
	// ErrGuardFailed is returned when a transition's guard returns false.
	ErrGuardFailed = errors.New("guard failed")
)

// Action is a function to be executed during a transition.
// It receives the context, the triggering event, and optional arguments.
type Action[S comparable, E comparable] func(ctx context.Context, event E, args ...any) error

// Guard is a function to check if a transition is allowed.
// It receives the context, the triggering event, and optional arguments.
type Guard[S comparable, E comparable] func(ctx context.Context, event E, args ...any) bool

// transition represents a state transition configuration.
type transition[S comparable, E comparable] struct {
	From   S
	Event  E
	To     S
	Action Action[S, E]
	Guard  Guard[S, E]
}

// StateMachine represents a finite state machine.
// It is safe for concurrent use.
type StateMachine[S comparable, E comparable] struct {
	current     S
	initial     S
	transitions map[S]map[E]*transition[S, E]
	lock        sync.RWMutex
}

// New creates a new StateMachine with the given initial state.
func New[S comparable, E comparable](initial S) *StateMachine[S, E] {
	return &StateMachine[S, E]{
		current:     initial,
		initial:     initial,
		transitions: make(map[S]map[E]*transition[S, E]),
	}
}

// SetInitial sets the initial state and resets the current state to it.
func (fsm *StateMachine[S, E]) SetInitial(state S) {
	fsm.lock.Lock()
	defer fsm.lock.Unlock()
	fsm.initial = state
	fsm.current = state
}

// AddTransition adds a new transition to the state machine.
// If a transition for the same from-state and event already exists, it is overwritten.
func (fsm *StateMachine[S, E]) AddTransition(from S, event E, to S, guard Guard[S, E], action Action[S, E]) {
	fsm.lock.Lock()
	defer fsm.lock.Unlock()

	if _, ok := fsm.transitions[from]; !ok {
		fsm.transitions[from] = make(map[E]*transition[S, E])
	}
	fsm.transitions[from][event] = &transition[S, E]{
		From:   from,
		Event:  event,
		To:     to,
		Guard:  guard,
		Action: action,
	}
}

// Fire triggers an event, attempting to transition the state machine.
// It returns an error if the transition is not valid, the guard fails, or the action returns an error.
func (fsm *StateMachine[S, E]) Fire(ctx context.Context, event E, args ...any) error {
	fsm.lock.Lock()
	defer fsm.lock.Unlock()

	transMap, ok := fsm.transitions[fsm.current]
	if !ok {
		return fmt.Errorf("%w: state=%v event=%v", ErrNoTransition, fsm.current, event)
	}

	trans, ok := transMap[event]
	if !ok {
		return fmt.Errorf("%w: state=%v event=%v", ErrNoTransition, fsm.current, event)
	}

	if trans.Guard != nil {
		if !trans.Guard(ctx, event, args...) {
			return fmt.Errorf("%w: state=%v event=%v", ErrGuardFailed, fsm.current, event)
		}
	}

	if trans.Action != nil {
		if err := trans.Action(ctx, event, args...); err != nil {
			return fmt.Errorf("action failed: %w", err)
		}
	}

	fsm.current = trans.To
	return nil
}

// Current returns the current state of the state machine.
func (fsm *StateMachine[S, E]) Current() S {
	fsm.lock.RLock()
	defer fsm.lock.RUnlock()
	return fsm.current
}

// CanFire checks if an event can be fired in the current state.
// It returns true if a transition exists and the guard (if any) passes.
func (fsm *StateMachine[S, E]) CanFire(ctx context.Context, event E, args ...any) bool {
	fsm.lock.RLock()
	defer fsm.lock.RUnlock()

	transMap, ok := fsm.transitions[fsm.current]
	if !ok {
		return false
	}

	trans, ok := transMap[event]
	if !ok {
		return false
	}

	if trans.Guard != nil {
		return trans.Guard(ctx, event, args...)
	}

	return true
}

// ToGraphviz returns the DOT representation of the state machine.
// It attempts to sort states and events by their string representation for deterministic output.
func (fsm *StateMachine[S, E]) ToGraphviz() string {
	fsm.lock.RLock()
	defer fsm.lock.RUnlock()

	var sb strings.Builder
	sb.WriteString("digraph FSM {\n")
	sb.WriteString(fmt.Sprintf("  // Initial state: %v\n", fsm.initial))
	sb.WriteString(fmt.Sprintf("  \"%v\" [shape=doublecircle];\n", fsm.initial))

	// Collect transitions for sorting
	type t struct {
		from  string
		event string
		to    string
		raw   *transition[S, E]
	}
	var transitions []t

	for from, eventMap := range fsm.transitions {
		for event, trans := range eventMap {
			transitions = append(transitions, t{
				from:  fmt.Sprintf("%v", from),
				event: fmt.Sprintf("%v", event),
				to:    fmt.Sprintf("%v", trans.To),
				raw:   trans,
			})
		}
	}

	// Sort transitions
	sort.Slice(transitions, func(i, j int) bool {
		if transitions[i].from != transitions[j].from {
			return transitions[i].from < transitions[j].from
		}
		if transitions[i].event != transitions[j].event {
			return transitions[i].event < transitions[j].event
		}
		return transitions[i].to < transitions[j].to
	})

	for _, tr := range transitions {
		sb.WriteString(fmt.Sprintf("  \"%s\" -> \"%s\" [label=\"%s\"];\n", tr.from, tr.to, tr.event))
	}

	sb.WriteString("}\n")
	return sb.String()
}
