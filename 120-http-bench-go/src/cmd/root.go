package cmd

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/spf13/cobra"

	"github.com/generic/http-bench-go/src/loadgen"
	"github.com/generic/http-bench-go/src/report"
)

var (
	urlStr      string
	concurrency int
	duration    time.Duration
	rateLimit   int
	headers     []string
)

var rootCmd = &cobra.Command{
	Use:   "http-bench",
	Short: "A simple HTTP load testing tool",
	Run: func(cmd *cobra.Command, args []string) {
		if urlStr == "" {
			// This check is redundant if using MarkFlagRequired but good for safety
			fmt.Println("Error: --url is required")
			os.Exit(1)
		}

		config := loadgen.Config{
			URL:         urlStr,
			Concurrency: concurrency,
			Duration:    duration,
			RateLimit:   rateLimit,
			Headers:     headers,
		}

		fmt.Printf("Starting benchmark for %s\n", urlStr)
		fmt.Printf("Concurrency: %d, Duration: %v, Rate Limit: %d req/s\n", concurrency, duration, rateLimit)

		lg := loadgen.New(config)
		result := lg.Run(context.Background())

		report.Print(result)
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}

func init() {
	rootCmd.Flags().StringVar(&urlStr, "url", "", "Target URL (required)")
	rootCmd.Flags().IntVarP(&concurrency, "concurrency", "c", 10, "Number of concurrent workers")
	rootCmd.Flags().DurationVarP(&duration, "duration", "z", 30*time.Second, "Test duration (e.g., 10s, 1m)")
	rootCmd.Flags().IntVarP(&rateLimit, "rate", "q", 100, "Requests per second limit (0 for unlimited)")
	rootCmd.Flags().StringArrayVarP(&headers, "header", "H", []string{}, "Custom header 'Key: Value'")

	_ = rootCmd.MarkFlagRequired("url")
}
