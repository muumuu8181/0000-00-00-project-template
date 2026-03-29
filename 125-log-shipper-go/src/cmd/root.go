package cmd

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/spf13/cobra"
	"log-shipper/src/buffer"
	"log-shipper/src/config"
	"log-shipper/src/processor"
	"log-shipper/src/shipper"
	"log-shipper/src/tailer"
)

var cfg *config.Config

var rootCmd = &cobra.Command{
	Use:   "log-shipper",
	Short: "Tail log files and ship entries to remote endpoints",
	RunE: func(cmd *cobra.Command, args []string) error {
		// Validation
		if err := cfg.Validate(); err != nil {
			return err
		}

		// Components
		t, err := tailer.NewTailer(cfg.LogFile)
		if err != nil {
			return fmt.Errorf("failed to create tailer: %w", err)
		}

		p, err := processor.NewProcessor(cfg)
		if err != nil {
			return fmt.Errorf("failed to create processor: %w", err)
		}

		buf := buffer.NewBuffer()

		var s shipper.Shipper
		switch cfg.ShipMode {
		case "http":
			s = shipper.NewHttpShipper(cfg)
		case "file":
			s = shipper.NewFileShipper(cfg)
		case "syslog":
			s = shipper.NewSyslogShipper(cfg)
		default:
			return fmt.Errorf("unknown ship mode: %s", cfg.ShipMode)
		}

		// Start Tailing
		if err := t.Start(); err != nil {
			return fmt.Errorf("failed to start tailer: %w", err)
		}
		defer t.Stop()

		log.Printf("Started tailing %s, shipping to %s", cfg.LogFile, cfg.ShipMode)

		// Context for shutdown
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()

		// Signal handling
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

		// Ticker for flushing buffer
		ticker := time.NewTicker(2 * time.Second) // Flush every 2 seconds
		defer ticker.Stop()

		for {
			select {
			case <-sigChan:
				log.Println("Shutting down...")
				// Flush remaining?
				flush(ctx, buf, s)
				return nil
            case err := <-t.Errors:
                log.Printf("Tailer error: %v", err)
			case line, ok := <-t.Lines:
				if !ok {
					// Tailer closed
					return nil
				}
				entry := p.Process(line)
				if entry != nil {
					buf.Add(entry)
				}
			case <-ticker.C:
				flush(ctx, buf, s)
			}
		}
	},
}

func flush(ctx context.Context, buf *buffer.Buffer, s shipper.Shipper) {
	batchSize := 10 // Configurable?
	for {
		batch := buf.GetBatch(batchSize)
		if len(batch) == 0 {
			return
		}

		if err := s.Ship(ctx, batch); err != nil {
			log.Printf("Failed to ship batch of %d: %v", len(batch), err)
			// Don't remove from buffer, will retry next tick
			break
		}

		log.Printf("Shipped %d entries", len(batch))
		buf.RemoveFirst(len(batch))
	}
}

func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func init() {
	cfg = config.NewConfig()
	// Flags override env vars
	rootCmd.PersistentFlags().StringVar(&cfg.LogFile, "log-file", cfg.LogFile, "Path to log file")
	rootCmd.PersistentFlags().StringVar(&cfg.TargetURL, "target-url", cfg.TargetURL, "Target URL for HTTP mode")
	rootCmd.PersistentFlags().StringVar(&cfg.LogLevel, "log-level", cfg.LogLevel, "Minimum log level")
	rootCmd.PersistentFlags().StringVar(&cfg.FilterRegex, "filter-regex", cfg.FilterRegex, "Regex filter")
	rootCmd.PersistentFlags().StringVar(&cfg.ShipMode, "ship-mode", cfg.ShipMode, "Shipping mode (http, file, syslog)")
	rootCmd.PersistentFlags().StringVar(&cfg.OutputFile, "output-file", cfg.OutputFile, "Output file for file mode")
	rootCmd.PersistentFlags().StringVar(&cfg.SyslogAddr, "syslog-addr", cfg.SyslogAddr, "Syslog address")
}
