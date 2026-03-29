package scanner

import (
	"net"
	"strconv"
	"sync"
	"time"

	"github.com/user/116-port-scanner-go/src/model"
)

// ScanJob represents a single port scan task.
type ScanJob struct {
	Host     string
	Port     int
	Protocol string
	Timeout  time.Duration
}

// WorkerPool manages the concurrent scanning.
type WorkerPool struct {
	Jobs    chan ScanJob
	Results chan model.ScanResult
	wg      sync.WaitGroup
}

// NewWorkerPool creates a new worker pool.
func NewWorkerPool(bufferSize int) *WorkerPool {
	return &WorkerPool{
		Jobs:    make(chan ScanJob, bufferSize),
		Results: make(chan model.ScanResult, bufferSize),
	}
}

// Start launches the workers.
func (wp *WorkerPool) Start(concurrency int) {
	for i := 0; i < concurrency; i++ {
		wp.wg.Add(1)
		go wp.worker()
	}
}

// Wait waits for all workers to finish.
// The caller must ensure that the Jobs channel is closed before calling Wait.
func (wp *WorkerPool) Wait() {
	wp.wg.Wait()
	close(wp.Results)
}

func (wp *WorkerPool) worker() {
	defer wp.wg.Done()
	for job := range wp.Jobs {
		result := scanPort(job)
		wp.Results <- result
	}
}

func scanPort(job ScanJob) model.ScanResult {
	address := net.JoinHostPort(job.Host, strconv.Itoa(job.Port))

	result := model.ScanResult{
		Port:     job.Port,
		Protocol: job.Protocol,
		Service:  GetServiceName(job.Port, job.Protocol),
	}

	conn, err := net.DialTimeout(job.Protocol, address, job.Timeout)
	if err != nil {
		result.State = "closed"
		return result
	}
	defer conn.Close()

	result.State = "open"

	// Banner grabbing for TCP only
	if job.Protocol == "tcp" {
		result.Banner = GrabBanner(conn, time.Second*2)
	}

	return result
}
