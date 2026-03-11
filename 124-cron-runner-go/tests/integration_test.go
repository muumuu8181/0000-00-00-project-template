package tests

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/generic/124-cron-runner-go/src/config"
	"github.com/generic/124-cron-runner-go/src/runner"
	"github.com/generic/124-cron-runner-go/src/scheduler"
)

func TestIntegration_Scheduler(t *testing.T) {
	// Start mock webhook server to verify alerting integration
	webhookCalls := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		webhookCalls++
		w.WriteHeader(http.StatusOK)
	}))
	defer server.Close()

	cfg := &config.Config{
		Jobs: []config.JobConfig{
			{
				Name:       "integration-job",
				Schedule:   "@every 1s",
				Command:    "echo integration",
				WebhookURL: server.URL,
			},
		},
	}

	sched := scheduler.NewScheduler(cfg)
	err := sched.AddJob(cfg.Jobs[0])
	if err != nil {
		t.Fatalf("failed to add job: %v", err)
	}

	sched.Start()

	// Let it run for enough time to trigger at least once (schedule is every 1s)
	// We wait 2.5s to be safe
	time.Sleep(2500 * time.Millisecond)

	sched.Stop()

	// Verify job execution state
	job := sched.Jobs[0]

	// Accessing job state requires caution if concurrent writes were happening,
	// but Scheduler.Stop() stops new runs. Active runs might be finishing.
	// We'll assume for this test that 2.5s is enough for "echo integration" to finish.

	if job.LastRun.IsZero() {
		t.Fatal("job never ran")
	}

	if job.Status != runner.StatusSuccess {
		t.Fatalf("job status is %s, expected success", job.Status)
	}

	if webhookCalls == 0 {
		t.Fatal("webhook was never called")
	}
}
