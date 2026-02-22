package stats

import (
	"math"
	"sort"
	"sync"
	"time"
)

// Stats collects benchmark statistics.
type Stats struct {
	mu        sync.Mutex
	durations []time.Duration
	errors    int
	startTime time.Time
	endTime   time.Time
}

// Report holds the final benchmark results.
type Report struct {
	TotalRequests int
	TotalErrors   int
	Duration      time.Duration
	RPS           float64
	Min           time.Duration
	Max           time.Duration
	Mean          time.Duration
	P50           time.Duration
	P95           time.Duration
	P99           time.Duration
}

// New creates a new Stats collector.
func New() *Stats {
	return &Stats{
		startTime: time.Now(),
		durations: make([]time.Duration, 0, 1000),
	}
}

// Add records a request duration or error.
func (s *Stats) Add(d time.Duration, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err != nil {
		s.errors++
	} else {
		s.durations = append(s.durations, d)
	}
}

// Finalize calculates and returns the report.
func (s *Stats) Finalize() Report {
	s.endTime = time.Now()
	s.mu.Lock()
	defer s.mu.Unlock()

	totalDuration := s.endTime.Sub(s.startTime)
	totalReqs := len(s.durations) + s.errors
	rps := 0.0
	if totalDuration.Seconds() > 0 {
		rps = float64(totalReqs) / totalDuration.Seconds()
	}

	r := Report{
		TotalRequests: totalReqs,
		TotalErrors:   s.errors,
		Duration:      totalDuration,
		RPS:           rps,
	}

	if len(s.durations) == 0 {
		return r
	}

	sort.Slice(s.durations, func(i, j int) bool {
		return s.durations[i] < s.durations[j]
	})

	r.Min = s.durations[0]
	r.Max = s.durations[len(s.durations)-1]

	var sum time.Duration
	for _, d := range s.durations {
		sum += d
	}
	r.Mean = time.Duration(int64(sum) / int64(len(s.durations)))

	r.P50 = s.percentile(0.50)
	r.P95 = s.percentile(0.95)
	r.P99 = s.percentile(0.99)

	return r
}

func (s *Stats) percentile(p float64) time.Duration {
	if len(s.durations) == 0 {
		return 0
	}
	idx := int(math.Ceil(float64(len(s.durations))*p)) - 1
	if idx < 0 {
		idx = 0
	}
	if idx >= len(s.durations) {
		idx = len(s.durations) - 1
	}
	return s.durations[idx]
}
