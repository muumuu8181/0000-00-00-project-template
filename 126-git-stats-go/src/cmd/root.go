package cmd

import (
	"fmt"
	"os"
	"time"

	"github.com/spf13/cobra"
	"github.com/jules/126-git-stats-go/src/output"
	"github.com/jules/126-git-stats-go/src/stats"
)

var (
	format string
	since  string
	until  string
)

var rootCmd = &cobra.Command{
	Use:   "git-stats [repo-path]",
	Short: "Analyze git repository statistics",
	Long:  `A CLI tool to analyze git repositories and output statistics about commit frequency, file churn, and more.`,
	Args:  cobra.MaximumNArgs(1),
	Run: func(cmd *cobra.Command, args []string) {
		repoPath := "."
		if len(args) > 0 {
			repoPath = args[0]
		}

		var sinceTime, untilTime time.Time
		var err error

		if since != "" {
			sinceTime, err = time.Parse("2006-01-02", since)
			if err != nil {
				fmt.Fprintf(os.Stderr, "Error parsing --since: %v. Use YYYY-MM-DD\n", err)
				os.Exit(1)
			}
		}

		if until != "" {
			untilTime, err = time.Parse("2006-01-02", until)
			if err != nil {
				fmt.Fprintf(os.Stderr, "Error parsing --until: %v. Use YYYY-MM-DD\n", err)
				os.Exit(1)
			}
		}

		s, err := stats.Analyze(repoPath, sinceTime, untilTime)
		if err != nil {
			fmt.Fprintf(os.Stderr, "Error analyzing repo: %v\n", err)
			os.Exit(1)
		}

		if format == "json" {
			if err := output.PrintJSON(s); err != nil {
				fmt.Fprintf(os.Stderr, "Error printing JSON: %v\n", err)
				os.Exit(1)
			}
		} else {
			output.PrintTable(s)
		}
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
	rootCmd.Flags().StringVar(&format, "format", "table", "Output format (json or table)")
	rootCmd.Flags().StringVar(&since, "since", "", "Start date (YYYY-MM-DD)")
	rootCmd.Flags().StringVar(&until, "until", "", "End date (YYYY-MM-DD)")
}
