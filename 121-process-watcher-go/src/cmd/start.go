package cmd

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"

	"github.com/spf13/cobra"
	"121-process-watcher-go/src/config"
	"121-process-watcher-go/src/process"
	"121-process-watcher-go/src/watcher"
)

var configFile string

// startCmd represents the start command
var startCmd = &cobra.Command{
	Use:   "start",
	Short: "Start watching a process",
	Run: func(cmd *cobra.Command, args []string) {
		// Load configuration
		cfg, err := config.LoadConfig(configFile)
		if err != nil {
			log.Fatalf("Failed to load config: %v", err)
		}

		if cfg.Command == "" {
			log.Fatal("No command specified in config or environment variables")
		}

		log.Printf("Starting watcher for command: %s", cfg.Command)

		// Create Process Manager
		pm := process.NewManager(cfg)

		// Create context for shutdown
		ctx, cancel := context.WithCancel(context.Background())
		defer cancel()

		// Start Process Manager
		if err := pm.Start(ctx); err != nil {
			log.Fatalf("Failed to start process manager: %v", err)
		}

		// Setup File Watcher
		var w *watcher.Watcher
		if len(cfg.WatchFiles) > 0 {
			w, err = watcher.NewWatcher(cfg.WatchFiles, func() {
				log.Println("File change detected, restarting process...")
				if err := pm.Restart(); err != nil {
					log.Printf("Failed to restart process: %v", err)
				}
			})
			if err != nil {
				log.Fatalf("Failed to create watcher: %v", err)
			}

			if err := w.Start(); err != nil {
				log.Fatalf("Failed to start watcher: %v", err)
			}
			log.Printf("Watching %d paths for changes", len(cfg.WatchFiles))
		}

		// Wait for OS signals
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

		log.Println("Process watcher is running. Press Ctrl+C to stop.")
		<-sigChan

		log.Println("Received shutdown signal...")

		// Cleanup
		if w != nil {
			w.Stop()
		}
		pm.Stop()

		log.Println("Shutdown complete.")
	},
}

func init() {
	rootCmd.AddCommand(startCmd)
	startCmd.Flags().StringVarP(&configFile, "config", "c", "", "Path to config file (optional)")
}
