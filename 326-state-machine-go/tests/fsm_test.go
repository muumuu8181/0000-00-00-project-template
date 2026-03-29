package fsm_test

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"sync"
	"testing"

	fsm "github.com/example/326-state-machine-go/src"
)

// Define states and events for testing
type State string
type Event string

const (
	StateIdle     State = "Idle"
	StateRunning  State = "Running"
	StatePaused   State = "Paused"
	StateFinished State = "Finished"

	EventStart  Event = "Start"
	EventPause  Event = "Pause"
	EventResume Event = "Resume"
	EventFinish Event = "Finish"
	EventReset  Event = "Reset"
)

func TestNormalFlow(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)

	sm.AddTransition(StateIdle, EventStart, StateRunning, nil, nil)
	sm.AddTransition(StateRunning, EventPause, StatePaused, nil, nil)
	sm.AddTransition(StatePaused, EventResume, StateRunning, nil, nil)
	sm.AddTransition(StateRunning, EventFinish, StateFinished, nil, nil)

	ctx := context.Background()

	if err := sm.Fire(ctx, EventStart); err != nil {
		t.Fatalf("failed to fire Start: %v", err)
	}
	if current := sm.Current(); current != StateRunning {
		t.Errorf("expected state Running, got %v", current)
	}

	if err := sm.Fire(ctx, EventPause); err != nil {
		t.Fatalf("failed to fire Pause: %v", err)
	}
	if current := sm.Current(); current != StatePaused {
		t.Errorf("expected state Paused, got %v", current)
	}

	if err := sm.Fire(ctx, EventResume); err != nil {
		t.Fatalf("failed to fire Resume: %v", err)
	}
	if current := sm.Current(); current != StateRunning {
		t.Errorf("expected state Running, got %v", current)
	}

	if err := sm.Fire(ctx, EventFinish); err != nil {
		t.Fatalf("failed to fire Finish: %v", err)
	}
	if current := sm.Current(); current != StateFinished {
		t.Errorf("expected state Finished, got %v", current)
	}
}

func TestGuard(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)
	allowed := false

	guard := func(ctx context.Context, e Event, args ...any) bool {
		return allowed
	}

	sm.AddTransition(StateIdle, EventStart, StateRunning, guard, nil)

	ctx := context.Background()

	// Guard is false
	if err := sm.Fire(ctx, EventStart); err == nil {
		t.Fatal("expected error due to guard failure, got nil")
	} else if !errors.Is(err, fsm.ErrGuardFailed) {
		t.Errorf("expected ErrGuardFailed, got %v", err)
	}

	if current := sm.Current(); current != StateIdle {
		t.Errorf("expected state to remain Idle, got %v", current)
	}

	// Guard is true
	allowed = true
	if err := sm.Fire(ctx, EventStart); err != nil {
		t.Fatalf("failed to fire Start with guard true: %v", err)
	}
	if current := sm.Current(); current != StateRunning {
		t.Errorf("expected state Running, got %v", current)
	}
}

func TestAction(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)
	actionExecuted := false

	action := func(ctx context.Context, e Event, args ...any) error {
		actionExecuted = true
		return nil
	}

	sm.AddTransition(StateIdle, EventStart, StateRunning, nil, action)

	if err := sm.Fire(context.Background(), EventStart); err != nil {
		t.Fatalf("failed to fire Start: %v", err)
	}

	if !actionExecuted {
		t.Error("action was not executed")
	}
}

func TestActionFailure(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)
	errAction := errors.New("action error")

	action := func(ctx context.Context, e Event, args ...any) error {
		return errAction
	}

	sm.AddTransition(StateIdle, EventStart, StateRunning, nil, action)

	if err := sm.Fire(context.Background(), EventStart); err == nil {
		t.Fatal("expected action error, got nil")
	} else if !strings.Contains(err.Error(), "action error") {
		t.Errorf("expected error containing 'action error', got %v", err)
	}

	if current := sm.Current(); current != StateIdle {
		t.Errorf("expected state to remain Idle on action failure, got %v", current)
	}
}

func TestNoTransition(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)

	if err := sm.Fire(context.Background(), EventStart); err == nil {
		t.Fatal("expected error for missing transition, got nil")
	} else if !errors.Is(err, fsm.ErrNoTransition) {
		t.Errorf("expected ErrNoTransition, got %v", err)
	}
}

func TestConcurrency(t *testing.T) {
	sm := fsm.New[int, string](0)

	// Simple counter state machine loop
	sm.AddTransition(0, "inc", 0, nil, func(ctx context.Context, e string, args ...any) error {
		return nil
	})

	var wg sync.WaitGroup
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			_ = sm.Fire(context.Background(), "inc")
			_ = sm.Current()
		}()
	}
	wg.Wait()
}

func TestContextAndArgs(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)

	type contextKey string
	const key contextKey = "key"

	action := func(ctx context.Context, e Event, args ...any) error {
		val := ctx.Value(key)
		if val != "value" {
			return fmt.Errorf("expected context value 'value', got %v", val)
		}
		if len(args) != 1 || args[0] != "arg" {
			return fmt.Errorf("expected arg 'arg', got %v", args)
		}
		return nil
	}

	sm.AddTransition(StateIdle, EventStart, StateRunning, nil, action)

	ctx := context.WithValue(context.Background(), key, "value")
	if err := sm.Fire(ctx, EventStart, "arg"); err != nil {
		t.Fatalf("failed to fire with context/args: %v", err)
	}
}

func TestGraphviz(t *testing.T) {
	sm := fsm.New[State, Event](StateIdle)
	sm.AddTransition(StateIdle, EventStart, StateRunning, nil, nil)

	dot := sm.ToGraphviz()
	if !strings.Contains(dot, "digraph FSM") {
		t.Error("expected digraph definition")
	}
	if !strings.Contains(dot, "Idle") {
		t.Error("expected Idle state")
	}
	if !strings.Contains(dot, "Running") {
		t.Error("expected Running state")
	}
	if !strings.Contains(dot, "Start") {
		t.Error("expected Start label")
	}
}
