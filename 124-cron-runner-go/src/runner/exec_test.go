package runner

import (
	"context"
	"fmt"
	"testing"
	"time"

	"github.com/generic/124-cron-runner-go/src/config"
)

func TestJob_Run_Success(t *testing.T) {
	cfg := config.JobConfig{
		Name:    "test-job",
		Command: "echo hello",
	}
	job := NewJob(cfg)

	ctx := context.Background()
	err := job.Run(ctx)
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}

	if job.Status != StatusSuccess {
		t.Errorf("expected status %s, got %s", StatusSuccess, job.Status)
	}

	if job.Output != "hello\n" {
		t.Errorf("expected output 'hello\\n', got '%s'", job.Output)
	}
}

func TestJob_Run_Failure(t *testing.T) {
	cfg := config.JobConfig{
		Name:    "fail-job",
		Command: "exit 1",
	}
	job := NewJob(cfg)

	ctx := context.Background()
	// Run should return error because exit code 1
	err := job.Run(ctx)
	if err == nil {
		t.Fatal("expected error, got nil")
	}

	if job.Status != StatusFailed {
		t.Errorf("expected status %s, got %s", StatusFailed, job.Status)
	}
}

func TestJob_Run_Timeout(t *testing.T) {
	cfg := config.JobConfig{
		Name:    "timeout-job",
		Command: "sleep",
		Args:    []string{"2"}, // Invoke directly to ensure signal handling works without shell interference
		Timeout: 500 * time.Millisecond,
	}
	job := NewJob(cfg)

	start := time.Now()
	err := job.Run(context.Background())
	duration := time.Since(start)

	if err == nil {
		t.Fatal("expected timeout error, got nil")
	}

	if duration >= 1500*time.Millisecond {
		t.Fatalf("job ran for %v, expected ~500ms", duration)
	}
}

func TestJob_Run_Overlap(t *testing.T) {
	cfg := config.JobConfig{
		Name:           "overlap-job",
		Command:        "sleep 1",
		PreventOverlap: true,
	}
	job := NewJob(cfg)

	// Simulate running state
	job.mu.Lock()
	job.Status = StatusRunning
	job.mu.Unlock()

	err := job.Run(context.Background())
	if err == nil {
		t.Fatal("expected overlap error, got nil")
	}
	if err.Error() != fmt.Sprintf("job %s skipped due to overlap", cfg.Name) {
		t.Errorf("expected overlap error, got %v", err)
	}

	// Test without overlap prevention
	cfg.PreventOverlap = false
	job = NewJob(cfg)
	job.mu.Lock()
	job.Status = StatusRunning
	job.mu.Unlock()

	// This should run. We cancel it immediately via context to avoid waiting.
	ctx, cancel := context.WithCancel(context.Background())
	cancel() // Cancel immediately

	err = job.Run(ctx)
	// Expect context canceled error, NOT overlap error
	if err != nil {
		if err.Error() == fmt.Sprintf("job %s skipped due to overlap", cfg.Name) {
			t.Fatal("job blocked by overlap prevention when disabled")
		}
	}
}
