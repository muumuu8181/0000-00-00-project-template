package scheduler

import (
	"context"
	"log/slog"

	"github.com/generic/124-cron-runner-go/src/alert"
	"github.com/generic/124-cron-runner-go/src/config"
	"github.com/generic/124-cron-runner-go/src/runner"
	"github.com/robfig/cron/v3"
)

// Scheduler manages cron jobs and their execution.
type Scheduler struct {
	Cron         *cron.Cron
	Jobs         []*runner.Job
	GlobalConfig config.GlobalConfig
}

// NewScheduler creates a new scheduler instance.
func NewScheduler(cfg *config.Config) *Scheduler {
	// Use a custom logger for cron if needed, or default
	c := cron.New(cron.WithLogger(cron.DefaultLogger))
	return &Scheduler{
		Cron:         c,
		Jobs:         make([]*runner.Job, 0),
		GlobalConfig: cfg.Global,
	}
}

// AddJob adds a job to the scheduler based on its configuration.
func (s *Scheduler) AddJob(cfg config.JobConfig) error {
	job := runner.NewJob(cfg)
	s.Jobs = append(s.Jobs, job)

	slog.Info("scheduling job", "job", cfg.Name, "schedule", cfg.Schedule)
	_, err := s.Cron.AddFunc(cfg.Schedule, func() {
		s.runJob(job)
	})
	return err
}

// runJob handles the execution of a job, including alerting.
func (s *Scheduler) runJob(job *runner.Job) {
	// Determine webhook URL: Job specific > Global > None
	webhookURL := job.Config.WebhookURL
	if webhookURL == "" {
		webhookURL = s.GlobalConfig.WebhookURL
	}

	// Start Alert (non-blocking)
	go alert.SendWebhook(webhookURL, job.Config.Name, "start", "", nil)

	// Execute Job
	// Note: We use context.Background() here because the scheduler itself
	// doesn't impose a strict deadline on the job, other than the job's own config.
	err := job.Run(context.Background())

	// Result Alert (non-blocking)
	if err != nil {
		go alert.SendWebhook(webhookURL, job.Config.Name, "failure", job.Output, err)
	} else {
		go alert.SendWebhook(webhookURL, job.Config.Name, "success", job.Output, nil)
	}
}

// Start starts the cron scheduler asynchronously.
func (s *Scheduler) Start() {
	slog.Info("starting scheduler")
	s.Cron.Start()
}

// Stop stops the cron scheduler.
func (s *Scheduler) Stop() {
	slog.Info("stopping scheduler")
	ctx := s.Cron.Stop()
	// Wait for running jobs to finish?
	// cron.Stop returns a context that is done when all jobs are finished.
	<-ctx.Done()
	slog.Info("scheduler stopped")
}
