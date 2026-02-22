package server

import (
	"fmt"
	"net/http"
	"sync"
)

// SSEManager manages Server-Sent Events clients.
type SSEManager struct {
	mu      sync.Mutex
	clients map[chan string]bool
}

// NewSSEManager creates a new SSEManager.
func NewSSEManager() *SSEManager {
	return &SSEManager{
		clients: make(map[chan string]bool),
	}
}

// ServeHTTP handles the SSE connection.
func (s *SSEManager) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.Header().Set("Access-Control-Allow-Origin", "*")

	clientChan := make(chan string)
	s.mu.Lock()
	s.clients[clientChan] = true
	s.mu.Unlock()

	notify := r.Context().Done()

	go func() {
		<-notify
		s.mu.Lock()
		delete(s.clients, clientChan)
		s.mu.Unlock()
		close(clientChan)
	}()

	for msg := range clientChan {
		fmt.Fprintf(w, "data: %s\n\n", msg)
		if f, ok := w.(http.Flusher); ok {
			f.Flush()
		}
	}
}

// Broadcast sends a message to all connected clients.
func (s *SSEManager) Broadcast(msg string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	for client := range s.clients {
		select {
		case client <- msg:
		default:
			// If client is blocked, skip to avoid blocking everyone.
		}
	}
}
