package runner

import (
	"sync"
	"time"

	"github.com/generic/124-cron-runner-go/src/config"
)

// JobStatus represents the current status of a job.
type JobStatus string

const (
	StatusIdle    JobStatus = "idle"
	StatusRunning JobStatus = "running"
	StatusSuccess JobStatus = "success"
	StatusFailed  JobStatus = "failed"
)

// Job represents a scheduled task with its runtime state.
type Job struct {
	Config config.JobConfig

	// Runtime state
	mu         sync.Mutex
	Status     JobStatus
	LastRun    time.Time
	LastResult error
	Output     string // Captured output from the last run
}

// NewJob creates a new Job instance from a configuration.
func NewJob(cfg config.JobConfig) *Job {
	return &Job{
		Config: cfg,
		Status: StatusIdle,
	}
}
