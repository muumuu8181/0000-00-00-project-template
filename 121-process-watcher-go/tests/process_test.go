package tests

import (
	"context"
	"testing"
	"time"

	"121-process-watcher-go/src/config"
	"121-process-watcher-go/src/process"
)

func TestProcessManager_StartStop(t *testing.T) {
	cfg := &config.Config{
		ProcessName:  "test-sleep",
		Command:      "sleep",
		Args:         []string{"10"},
		RestartDelay: 1,
		MaxRestarts:  1,
	}

	pm := process.NewManager(cfg)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	if err := pm.Start(ctx); err != nil {
		t.Fatalf("Failed to start process: %v", err)
	}

	// Allow some time for the goroutine to spin up
	time.Sleep(100 * time.Millisecond)

	if err := pm.Stop(); err != nil {
		t.Fatalf("Failed to stop process: %v", err)
	}
}

func TestProcessManager_Restart(t *testing.T) {
	cfg := &config.Config{
		ProcessName:  "test-restart",
		Command:      "echo",
		Args:         []string{"hello"},
		RestartDelay: 1,
		MaxRestarts:  1,
	}

	pm := process.NewManager(cfg)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	if err := pm.Start(ctx); err != nil {
		t.Fatalf("Failed to start process: %v", err)
	}

	// Manual restart
	if err := pm.Restart(); err != nil {
		t.Fatalf("Failed to restart process: %v", err)
	}

	pm.Stop()
}
