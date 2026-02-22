package tests

import (
	"sync"
	"testing"
	"time"

	emitter "342-event-emitter-go/src"
)

func TestSubscribeEmit(t *testing.T) {
	e := emitter.New()
	var called bool
	_, err := e.Subscribe("user.created", func() {
		called = true
	})
	if err != nil {
		t.Fatalf("Subscribe failed: %v", err)
	}

	e.Emit("user.created")
	if !called {
		t.Error("Handler was not called")
	}
}

func TestArguments(t *testing.T) {
	e := emitter.New()
	var result string
	e.Subscribe("message", func(msg string) {
		result = msg
	})

	e.Emit("message", "hello")
	if result != "hello" {
		t.Errorf("Expected 'hello', got '%s'", result)
	}
}

func TestWildcard(t *testing.T) {
	e := emitter.New()
	var count int
	e.Subscribe("foo.*", func() {
		count++
	})

	e.Emit("foo.bar")
	e.Emit("foo.baz")
	e.Emit("foo.bar.baz") // Should not match

	if count != 2 {
		t.Errorf("Expected count 2, got %d", count)
	}
}

func TestMultiLevelWildcard(t *testing.T) {
	e := emitter.New()
	var count int
	e.Subscribe("foo.#", func() {
		count++
	})

	e.Emit("foo.bar")
	e.Emit("foo.bar.baz")
	// foo matches foo.# as # matches empty segments effectively or checks immediately
	e.Emit("foo")

	if count != 3 {
		t.Errorf("Expected count 3, got %d", count)
	}
}

func TestOnce(t *testing.T) {
	e := emitter.New()
	var count int
	e.Once("event", func() {
		count++
	})

	e.Emit("event")
	e.Emit("event")

	if count != 1 {
		t.Errorf("Expected count 1, got %d", count)
	}
}

func TestUnsubscribe(t *testing.T) {
	e := emitter.New()
	var count int
	sub, _ := e.Subscribe("event", func() {
		count++
	})

	e.Emit("event")
	e.Unsubscribe(sub)
	e.Emit("event")

	if count != 1 {
		t.Errorf("Expected count 1, got %d", count)
	}
}

func TestAsync(t *testing.T) {
	e := emitter.New()
	var wg sync.WaitGroup
	wg.Add(1)

	e.Subscribe("async", func() {
		defer wg.Done()
		time.Sleep(10 * time.Millisecond)
	})

	e.EmitAsync("async")
	wg.Wait() // Should complete
}

func TestMiddleware(t *testing.T) {
	e := emitter.New()
	var log []string

	e.Use(func(topic string, args []interface{}, next func()) {
		log = append(log, "mw1 start")
		next()
		log = append(log, "mw1 end")
	})

	e.Use(func(topic string, args []interface{}, next func()) {
		log = append(log, "mw2 start")
		next()
		log = append(log, "mw2 end")
	})

	e.Subscribe("test", func() {
		log = append(log, "handler")
	})

	e.Emit("test")

	expected := []string{"mw1 start", "mw2 start", "handler", "mw2 end", "mw1 end"}
	if len(log) != len(expected) {
		t.Fatalf("Log length mismatch: got %v, want %v", log, expected)
	}
	for i, v := range expected {
		if log[i] != v {
			t.Errorf("Log[%d] mismatch: got %s, want %s", i, log[i], v)
		}
	}
}

func TestConcurrency(t *testing.T) {
	e := emitter.New()
	var wg sync.WaitGroup

	// Many subscribers
	for i := 0; i < 100; i++ {
		e.Subscribe("topic", func() {})
	}

	// Concurrent emits
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			e.Emit("topic")
		}()
	}

	// Concurrent subscribes
	for i := 0; i < 100; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			e.Subscribe("topic", func() {})
		}()
	}

	wg.Wait()
}

func TestArgumentMismatch(t *testing.T) {
    e := emitter.New()
    called := false
    e.Subscribe("topic", func(a int) {
        called = true
    })

    // Emit with string, should not call handler (type mismatch)
    e.Emit("topic", "string")
    if called {
        t.Error("Handler should not be called on type mismatch")
    }

    // Emit with int, should call
    e.Emit("topic", 123)
    if !called {
        t.Error("Handler should be called on match")
    }
}

func TestInvalidInputs(t *testing.T) {
    e := emitter.New()

    if _, err := e.Subscribe("", func(){}); err == nil {
        t.Error("Subscribe should fail with empty topic")
    }

    if _, err := e.Subscribe("topic", nil); err == nil {
        t.Error("Subscribe should fail with nil handler")
    }

    if _, err := e.Subscribe("topic", "not a function"); err == nil {
        t.Error("Subscribe should fail with non-function handler")
    }

    if err := e.Unsubscribe(nil); err == nil {
        t.Error("Unsubscribe should fail with nil subscription")
    }
}
