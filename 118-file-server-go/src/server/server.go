package server

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"
)

// Config holds the server configuration
type Config struct {
	Port     string
	Root     string
	Username string
	Password string
}

// Server represents the file server instance
type Server struct {
	config Config
	mux    *http.ServeMux
	srv    *http.Server
}

// New creates a new Server instance
func New(cfg Config) *Server {
	return &Server{
		config: cfg,
		mux:    http.NewServeMux(),
	}
}

// Start initializes routes and starts the HTTP server
func (s *Server) Start() error {
	s.setupRoutes()

	addr := fmt.Sprintf(":%s", s.config.Port)
	s.srv = &http.Server{
		Addr:         addr,
		Handler:      s.mux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("Starting server on %s, serving directory %s", addr, s.config.Root)
	if s.config.Username != "" {
		log.Println("Basic Authentication enabled")
	}

	if err := s.srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		return err
	}
	return nil
}

// Shutdown gracefully shuts down the server
func (s *Server) Shutdown(ctx context.Context) error {
	if s.srv != nil {
		return s.srv.Shutdown(ctx)
	}
	return nil
}

func (s *Server) setupRoutes() {
	fs := http.FileServer(http.Dir(s.config.Root))

	// Create a handler chain that routes /upload specifically, otherwise serves files
	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/upload" && r.Method == http.MethodPost {
			s.handleUpload(w, r)
			return
		}
		fs.ServeHTTP(w, r)
	})

	// Chain: Logging(CORS(Auth(Handler)))
	finalHandler := s.LoggingMiddleware(
		s.CORSMiddleware(
			s.BasicAuthMiddleware(handler),
		),
	)

	s.mux.Handle("/", finalHandler)
}
