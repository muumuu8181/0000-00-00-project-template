package emitter

import (
	"errors"
	"reflect"
	"sync"
)

// Handler is a generic function type.
// It can accept any number of arguments, but must match the event emission signature.
type Handler interface{}

// Subscription represents a subscription to a topic.
// It can be used to Unsubscribe later.
type Subscription struct {
	Topic string
	id    uint64
}

// listener holds the actual handler and metadata.
type listener struct {
	handler reflect.Value
	once    bool
	id      uint64
}

// Middleware is a function that intercepts events before they reach handlers.
// It receives the topic, arguments, and a Next function.
type Middleware func(topic string, args []interface{}, next func())

// Emitter manages subscriptions and event dispatching.
type Emitter struct {
	mu          sync.RWMutex
	listeners   map[string][]listener
	middlewares []Middleware
	nextSubID   uint64
}

// New creates a new Emitter instance.
func New() *Emitter {
	return &Emitter{
		listeners: make(map[string][]listener),
	}
}

// Subscribe registers a handler for a topic.
// The topic can contain wildcards ('*' matches one segment, '#' matches multi-level).
// The handler must be a function.
func (e *Emitter) Subscribe(topic string, handler Handler) (*Subscription, error) {
	if topic == "" {
		return nil, errors.New("topic cannot be empty")
	}
	if handler == nil {
		return nil, errors.New("handler cannot be nil")
	}

	val := reflect.ValueOf(handler)
	if val.Kind() != reflect.Func {
		return nil, errors.New("handler must be a function")
	}

	e.mu.Lock()
	defer e.mu.Unlock()

	id := e.nextSubID
	e.nextSubID++

	e.listeners[topic] = append(e.listeners[topic], listener{
		handler: val,
		once:    false,
		id:      id,
	})

	return &Subscription{Topic: topic, id: id}, nil
}

// Once registers a handler that runs only once.
func (e *Emitter) Once(topic string, handler Handler) (*Subscription, error) {
	if topic == "" {
		return nil, errors.New("topic cannot be empty")
	}
	if handler == nil {
		return nil, errors.New("handler cannot be nil")
	}

	val := reflect.ValueOf(handler)
	if val.Kind() != reflect.Func {
		return nil, errors.New("handler must be a function")
	}

	e.mu.Lock()
	defer e.mu.Unlock()

	id := e.nextSubID
	e.nextSubID++

	e.listeners[topic] = append(e.listeners[topic], listener{
		handler: val,
		once:    true,
		id:      id,
	})

	return &Subscription{Topic: topic, id: id}, nil
}

// Unsubscribe removes a subscription.
func (e *Emitter) Unsubscribe(sub *Subscription) error {
	if sub == nil {
		return errors.New("subscription cannot be nil")
	}

	e.mu.Lock()
	defer e.mu.Unlock()

	list, ok := e.listeners[sub.Topic]
	if !ok {
		return nil // Already unsubscribed or never existed
	}

	for i, l := range list {
		if l.id == sub.id {
			// Efficient removal: swap with last and pop, or slice append.
			// Slice append preserves order, which is often expected for event listeners.
			e.listeners[sub.Topic] = append(list[:i], list[i+1:]...)

			// If empty, cleanup map entry
			if len(e.listeners[sub.Topic]) == 0 {
				delete(e.listeners, sub.Topic)
			}
			return nil
		}
	}

	return nil
}
