package cmd

import (
	"context"
	"fmt"
	"io"
	"os"
	"os/signal"
	"strconv"
	"strings"

	"github.com/example/119-dns-resolver-go/src/model"
	"github.com/example/119-dns-resolver-go/src/output"
	"github.com/example/119-dns-resolver-go/src/resolver"
	"github.com/example/119-dns-resolver-go/src/runner"
	"github.com/spf13/cobra"
)

var (
	inputPath   string
	concurrency int
	outputFmt   string
	recordTypes string
)

var rootCmd = &cobra.Command{
	Use:   "dns-resolver",
	Short: "Batch DNS Resolver",
	Long:  `A high-performance batch DNS resolver supporting concurrent lookups and multiple record types.`,
	RunE: func(cmd *cobra.Command, args []string) error {
		// Validate output format
		var formatter output.Formatter
		switch strings.ToLower(outputFmt) {
		case "json":
			formatter = &output.JSONFormatter{}
		case "table":
			formatter = &output.TableFormatter{}
		default:
			return fmt.Errorf("invalid output format: %s", outputFmt)
		}

		// Parse record types
		var types []model.RecordType
		if recordTypes == "" {
			return fmt.Errorf("no record types specified")
		}
		for _, t := range strings.Split(recordTypes, ",") {
			t = strings.TrimSpace(t)
			rt := model.RecordType(strings.ToUpper(t))
			switch rt {
			case model.RecordTypeA, model.RecordTypeAAAA, model.RecordTypeMX, model.RecordTypeTXT, model.RecordTypeCNAME, model.RecordTypeNS:
				types = append(types, rt)
			default:
				return fmt.Errorf("invalid record type: %s", t)
			}
		}

		// Setup input
		var inputReader io.Reader
		if inputPath == "" || inputPath == "-" {
			// Check if stdin has data (pipe)
			stat, _ := os.Stdin.Stat()
			if (stat.Mode() & os.ModeCharDevice) != 0 {
				return fmt.Errorf("no input provided (use --input or pipe to stdin)")
			}
			inputReader = os.Stdin
		} else {
			f, err := os.Open(inputPath)
			if err != nil {
				return fmt.Errorf("failed to open input file: %w", err)
			}
			defer f.Close()
			inputReader = f
		}

		// Context with cancellation
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()

		// Handle signals
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, os.Interrupt)
		go func() {
			<-sigChan
			fmt.Fprintln(os.Stderr, "\nReceived interrupt, shutting down...")
			cancel()
		}()

		// Initialize components
		res := resolver.NewDefaultResolver()
		r := runner.NewBatchResolver(res, concurrency, types)

		// Run
		results := r.Run(ctx, inputReader)

		// Output
		if err := formatter.Format(results, os.Stdout); err != nil {
			return fmt.Errorf("failed to format output: %w", err)
		}

		return nil
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func init() {
	concurrencyDefault := 10
	if v := os.Getenv("CONCURRENCY"); v != "" {
		if c, err := strconv.Atoi(v); err == nil {
			concurrencyDefault = c
		}
	}
	outputDefault := "table"
	if v := os.Getenv("OUTPUT_FORMAT"); v != "" {
		outputDefault = v
	}
	typesDefault := "A,AAAA,MX,TXT,CNAME,NS"
	if v := os.Getenv("RECORD_TYPES"); v != "" {
		typesDefault = v
	}

	rootCmd.Flags().StringVarP(&inputPath, "input", "i", "", "Input file path (default: stdin)")
	rootCmd.Flags().IntVarP(&concurrency, "concurrency", "c", concurrencyDefault, "Number of concurrent workers")
	rootCmd.Flags().StringVarP(&outputFmt, "output", "o", outputDefault, "Output format (json, table)")
	rootCmd.Flags().StringVarP(&recordTypes, "types", "t", typesDefault, "Comma-separated record types")
}
