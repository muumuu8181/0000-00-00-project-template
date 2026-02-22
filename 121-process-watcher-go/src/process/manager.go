package process

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/exec"
	"sync"
	"syscall"
	"time"

	"121-process-watcher-go/src/config"
)

// Manager handles the lifecycle of the watched process.
type Manager struct {
	cfg         *config.Config
	cmd         *exec.Cmd
	mu          sync.Mutex
	restarts    int
	maxRestarts int
	isRunning   bool
	processDone chan struct{} // Closed when the current process exits
	cancel      context.CancelFunc // Cancels the current run loop
}

// NewManager creates a new process manager with the given configuration.
func NewManager(cfg *config.Config) *Manager {
	return &Manager{
		cfg:         cfg,
		maxRestarts: cfg.MaxRestarts,
	}
}

// Start launches the process and begins monitoring it.
func (m *Manager) Start(ctx context.Context) error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if m.isRunning {
		return fmt.Errorf("process is already running")
	}

	m.isRunning = true
	m.restarts = 0

	// Create a context for this specific run loop session
	runCtx, cancel := context.WithCancel(ctx)
	m.cancel = cancel

	// Run monitoring loop in background with the session context
	go m.runLoop(runCtx)

	return nil
}

// Stop terminates the process gracefully.
func (m *Manager) Stop() error {
	m.mu.Lock()
	if !m.isRunning {
		m.mu.Unlock()
		return nil
	}
	m.isRunning = false

	// Signal the run loop to stop (interrupts any sleep in handleRestartWait)
	if m.cancel != nil {
		m.cancel()
	}

	cmd := m.cmd
	doneCh := m.processDone
	m.mu.Unlock()

	log.Printf("Stopping process manager for %s...", m.cfg.ProcessName)

	if cmd != nil && cmd.Process != nil && doneCh != nil {
		// Try SIGTERM first
		log.Println("Sending SIGTERM...")
		if err := cmd.Process.Signal(syscall.SIGTERM); err != nil {
			log.Printf("Failed to send SIGTERM: %v", err)
			cmd.Process.Kill()
			return nil
		}

		// Wait for exit or timeout
		select {
		case <-doneCh:
			log.Println("Process exited gracefully.")
		case <-time.After(5 * time.Second):
			log.Println("Graceful shutdown timed out, sending SIGKILL...")
			cmd.Process.Kill()
			// Wait for it to actually exit to avoid zombies or race conditions
			<-doneCh
		}
	}

	return nil
}

// Restart stops and then starts the process again.
func (m *Manager) Restart() error {
	log.Println("Manual restart triggered...")
	if err := m.Stop(); err != nil {
		return err
	}

	// Give it a moment to cleanup (ports, files)
	time.Sleep(1 * time.Second)

	// Start again
	return m.Start(context.Background())
}

// runLoop manages the process execution and automatic restarts.
func (m *Manager) runLoop(ctx context.Context) {
	for {
		// Check context cancellation first
		select {
		case <-ctx.Done():
			return
		default:
		}

		m.mu.Lock()
		// If context is cancelled or stopped explicitly, exit
		if !m.isRunning {
			m.mu.Unlock()
			return
		}

		// Create command
		cmd := exec.Command(m.cfg.Command, m.cfg.Args...)
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		// Set process group
		cmd.SysProcAttr = &syscall.SysProcAttr{Setpgid: true}

		m.cmd = cmd
		m.processDone = make(chan struct{})
		m.mu.Unlock()

		log.Printf("Starting process: %s %v", m.cfg.Command, m.cfg.Args)
		m.notify("started", "Process started")

		err := cmd.Start()
		if err != nil {
			log.Printf("Failed to start process: %v", err)
			m.notify("error", fmt.Sprintf("Failed to start: %v", err))

			// Signal that "process" (setup) is done so Stop() doesn't hang if called
			m.mu.Lock()
			if m.processDone != nil {
				close(m.processDone)
			}
			m.mu.Unlock()

			if !m.handleRestartWait(ctx) {
				return
			}
			continue
		}

		// Wait for process to exit
		err = cmd.Wait()

		// Signal exit
		m.mu.Lock()
		if m.processDone != nil {
			close(m.processDone)
		}

		// If we stopped explicitly or context cancelled, don't restart
		if !m.isRunning || ctx.Err() != nil {
			m.mu.Unlock()
			return
		}
		m.mu.Unlock()

		log.Printf("Process exited: %v", err)
		m.notify("exited", fmt.Sprintf("Process exited: %v", err))

		if !m.handleRestartWait(ctx) {
			return
		}
	}
}

// handleRestartWait checks if we should restart and waits for the delay.
// Returns true if we should continue the loop, false otherwise.
func (m *Manager) handleRestartWait(ctx context.Context) bool {
	m.mu.Lock()
	// Check if already stopped
	if !m.isRunning {
		m.mu.Unlock()
		return false
	}

	if m.restarts >= m.maxRestarts {
		log.Printf("Max restarts (%d) reached. Giving up.", m.maxRestarts)
		m.notify("gave_up", "Max restarts reached")
		m.isRunning = false
		m.mu.Unlock()
		return false
	}

	m.restarts++
	delay := time.Duration(m.cfg.RestartDelay) * time.Second
	log.Printf("Restarting in %v (attempt %d/%d)...", delay, m.restarts, m.maxRestarts)
	m.mu.Unlock()

	// Wait for delay OR context cancellation
	select {
	case <-time.After(delay):
		// Check context one last time
		if ctx.Err() != nil {
			return false
		}
		return true
	case <-ctx.Done():
		return false
	}
}

// notify sends a webhook notification.
func (m *Manager) notify(event, message string) {
	if m.cfg.WebhookURL == "" {
		return
	}

	payload := map[string]interface{}{
		"process":   m.cfg.ProcessName,
		"event":     event,
		"message":   message,
		"timestamp": time.Now().Format(time.RFC3339),
	}

	body, _ := json.Marshal(payload)

	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		req, err := http.NewRequestWithContext(ctx, "POST", m.cfg.WebhookURL, bytes.NewBuffer(body))
		if err != nil {
			log.Printf("Failed to create webhook request: %v", err)
			return
		}
		req.Header.Set("Content-Type", "application/json")

		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			log.Printf("Failed to send webhook: %v", err)
			return
		}
		defer resp.Body.Close()
	}()
}
