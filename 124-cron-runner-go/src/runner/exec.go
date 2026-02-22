package runner

import (
	"bytes"
	"context"
	"fmt"
	"log/slog"
	"os/exec"
	"time"
)

// Run executes the job command and captures output.
// It respects the context for cancellation.
func (j *Job) Run(ctx context.Context) error {
	j.mu.Lock()
	if j.Config.PreventOverlap && j.Status == StatusRunning {
		j.mu.Unlock()
		slog.Warn("skipping job execution due to overlap", "job", j.Config.Name)
		return fmt.Errorf("job %s skipped due to overlap", j.Config.Name)
	}
	j.Status = StatusRunning
	j.mu.Unlock()

	start := time.Now()

	// Apply timeout if configured
	if j.Config.Timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, j.Config.Timeout)
		defer cancel()
	}

	// Ensure status is updated on exit
	defer func() {
		j.mu.Lock()
		j.LastRun = start
		if j.LastResult != nil {
			j.Status = StatusFailed
		} else {
			j.Status = StatusSuccess
		}
		j.mu.Unlock()
	}()

	slog.Info("starting job", "job", j.Config.Name, "command", j.Config.Command)

	var cmd *exec.Cmd
	if len(j.Config.Args) > 0 {
		cmd = exec.CommandContext(ctx, j.Config.Command, j.Config.Args...)
	} else {
		// Use sh -c for command string if no args provided
		cmd = exec.CommandContext(ctx, "sh", "-c", j.Config.Command)
	}

	var output bytes.Buffer
	cmd.Stdout = &output
	cmd.Stderr = &output

	err := cmd.Run()

	j.mu.Lock()
	j.Output = output.String()
	j.LastResult = err
	j.mu.Unlock()

	if err != nil {
		slog.Error("job failed", "job", j.Config.Name, "error", err)
		return fmt.Errorf("job failed: %w", err)
	}

	slog.Info("job completed successfully", "job", j.Config.Name)
	return nil
}
