package report

import (
	"fmt"
	"time"

	"github.com/generic/http-bench-go/src/stats"
)

// Print outputs the benchmark report to stdout.
func Print(r stats.Report) {
	fmt.Println("\n--- Benchmark Report ---")
	fmt.Printf("Total Requests: %d\n", r.TotalRequests)
	fmt.Printf("Successful:     %d\n", r.TotalRequests-r.TotalErrors)
	fmt.Printf("Failed:         %d\n", r.TotalErrors)
	fmt.Printf("Duration:       %v\n", r.Duration.Round(time.Millisecond))
	fmt.Printf("Throughput:     %.2f req/s\n", r.RPS)

	fmt.Println("\nLatency Distribution:")
	fmt.Printf("  Min:  %v\n", r.Min)
	fmt.Printf("  Mean: %v\n", r.Mean)
	fmt.Printf("  P50:  %v\n", r.P50)
	fmt.Printf("  P95:  %v\n", r.P95)
	fmt.Printf("  P99:  %v\n", r.P99)
	fmt.Printf("  Max:  %v\n", r.Max)

	if r.TotalRequests > 0 {
		errorRate := float64(r.TotalErrors) / float64(r.TotalRequests) * 100
		fmt.Printf("\nError Rate:     %.2f%%\n", errorRate)
	}
}
