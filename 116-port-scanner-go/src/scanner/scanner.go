package scanner

import (
	"time"

	"github.com/user/116-port-scanner-go/src/model"
)

// Scanner is the main entry point for scanning.
type Scanner struct {
	Config model.ScanConfig
}

// NewScanner creates a new Scanner instance.
func NewScanner(config model.ScanConfig) *Scanner {
	return &Scanner{Config: config}
}

// Scan performs the port scan based on the configuration.
func (s *Scanner) Scan() []model.ScanResult {
	// Create worker pool with buffer size based on concurrency or a fixed reasonable size
	pool := NewWorkerPool(s.Config.Concurrency)

	// Start workers
	pool.Start(s.Config.Concurrency)

	// Producer: Send jobs to the pool
	go func() {
		defer close(pool.Jobs)
		for _, port := range s.Config.Ports {
			job := ScanJob{
				Host:     s.Config.Host,
				Port:     port,
				Protocol: s.Config.Protocol,
				Timeout:  time.Duration(s.Config.Timeout) * time.Millisecond,
			}
			pool.Jobs <- job
		}
	}()

	// Wait for workers to finish in a separate goroutine so we can collect results concurrently
	// We need a channel to signal when Wait is done so we don't return before Results is closed
	// Actually, range over Results will finish when Results is closed.
	// So we just need to ensure Results is closed when all workers are done.
	go func() {
		pool.Wait()
	}()

	var results []model.ScanResult
	// Consumer: Collect results
	for result := range pool.Results {
		if result.State == "open" {
			results = append(results, result)
		}
	}

	return results
}
