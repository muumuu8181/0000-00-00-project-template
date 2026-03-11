package emitter

import (
	"reflect"
	"strings"
)

// Use adds middleware to the emitter.
// Middlewares are executed in the order they are added.
func (e *Emitter) Use(middleware ...Middleware) {
	e.mu.Lock()
	defer e.mu.Unlock()
	e.middlewares = append(e.middlewares, middleware...)
}

// matchTopic checks if a topic matches a pattern.
// Patterns:
// - `*` matches exactly one segment.
// - `#` matches zero or more segments at the end.
func matchTopic(pattern, topic string) bool {
	if pattern == topic {
		return true
	}

	pParts := strings.Split(pattern, ".")
	tParts := strings.Split(topic, ".")

	for i, p := range pParts {
		if p == "#" {
			return true
		}
		if i >= len(tParts) {
			return false
		}
		if p != "*" && p != tParts[i] {
			return false
		}
	}

	return len(pParts) == len(tParts)
}

// Emit dispatches an event synchronously.
// It executes all matching handlers and middlewares.
// Returns an error if middleware fails (if implemented) or other issues occur.
func (e *Emitter) Emit(topic string, args ...interface{}) error {
	return e.dispatch(topic, args, false)
}

// EmitAsync dispatches an event asynchronously.
// Handlers are executed in separate goroutines.
// Middlewares are executed synchronously before dispatching async handlers.
func (e *Emitter) EmitAsync(topic string, args ...interface{}) error {
	return e.dispatch(topic, args, true)
}

func (e *Emitter) dispatch(topic string, args []interface{}, async bool) error {
	e.mu.RLock()
	// Snapshot middlewares to avoid holding lock during execution
	mws := make([]Middleware, len(e.middlewares))
	copy(mws, e.middlewares)
	e.mu.RUnlock()

	// Capture handlers and handle 'Once' removal
	// We need write lock to potentially modify the map for 'Once' listeners.
	e.mu.Lock()
	var handlersToCall []reflect.Value

	// Check all patterns for matches
	// Optimization: If we have many listeners, iterating all patterns is O(N).
	// But it supports wildcards.
	for pattern, listeners := range e.listeners {
		if matchTopic(pattern, topic) {
			var keep []listener
			for _, l := range listeners {
				handlersToCall = append(handlersToCall, l.handler)
				if !l.once {
					keep = append(keep, l)
				}
			}

			// Update the listener list if changed
			if len(keep) != len(listeners) {
				if len(keep) == 0 {
					delete(e.listeners, pattern)
				} else {
					e.listeners[pattern] = keep
				}
			}
		}
	}
	e.mu.Unlock()

	// Define the execution logic for handlers
	executeHandlers := func() {
		for _, fn := range handlersToCall {
			fn := fn // capture loop variable

			runner := func() {
				// Prepare arguments using reflection
				// We need to match arguments to function signature
				fnType := fn.Type()
				if fnType.NumIn() != len(args) {
					// Argument count mismatch. Skip this handler.
					return
				}

				callArgs := make([]reflect.Value, len(args))
				for i, arg := range args {
					expectedType := fnType.In(i)

					if arg == nil {
						// Handle nil arguments
						// Check if expected type can hold nil (interface, pointer, slice, map, func, chan)
						switch expectedType.Kind() {
						case reflect.Interface, reflect.Ptr, reflect.Slice, reflect.Map, reflect.Func, reflect.Chan:
							callArgs[i] = reflect.Zero(expectedType)
						default:
							// Cannot pass nil to value type (e.g. int, string)
							return // mismatch
						}
					} else {
						val := reflect.ValueOf(arg)
						if val.Type().AssignableTo(expectedType) {
							callArgs[i] = val
						} else if val.Type().ConvertibleTo(expectedType) {
							callArgs[i] = val.Convert(expectedType)
						} else {
							// Type mismatch
							return
						}
					}
				}

				// Safe call
				defer func() {
					if r := recover(); r != nil {
						// Recover from panic in handler
						// Log or ignore
					}
				}()
				fn.Call(callArgs)
			}

			if async {
				go runner()
			} else {
				runner()
			}
		}
	}

	// Chain middlewares
	// Execution order: mw1 -> mw2 -> ... -> executeHandlers
	var next func() = executeHandlers

	for i := len(mws) - 1; i >= 0; i-- {
		mw := mws[i]
		n := next
		next = func() {
			mw(topic, args, n)
		}
	}

	// Execute the chain
	next()

	return nil
}
