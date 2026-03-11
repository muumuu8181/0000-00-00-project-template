package cmd

import (
	"log/slog"
	"os"
	"os/signal"
	"syscall"

	"github.com/generic/124-cron-runner-go/src/config"
	"github.com/generic/124-cron-runner-go/src/scheduler"
	"github.com/spf13/cobra"
)

var runCmd = &cobra.Command{
	Use:   "run",
	Short: "Run the cron scheduler",
	Run: func(cmd *cobra.Command, args []string) {
		cfgPath, _ := cmd.Flags().GetString("config")
		if cfgPath == "" {
			slog.Error("config file path is required (use --config or -c)")
			os.Exit(1)
		}

		slog.Info("loading configuration", "path", cfgPath)
		cfg, err := config.LoadConfig(cfgPath)
		if err != nil {
			slog.Error("failed to load config", "error", err)
			os.Exit(1)
		}

		sched := scheduler.NewScheduler(cfg)
		for _, jobCfg := range cfg.Jobs {
			if err := sched.AddJob(jobCfg); err != nil {
				slog.Error("failed to add job", "job", jobCfg.Name, "error", err)
				os.Exit(1)
			}
		}

		sched.Start()
		slog.Info("scheduler started")

		// Wait for shutdown signal
		sigChan := make(chan os.Signal, 1)
		signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
		sig := <-sigChan
		slog.Info("received signal, shutting down", "signal", sig)

		sched.Stop()
		slog.Info("scheduler stopped")
	},
}

func init() {
	runCmd.Flags().StringP("config", "c", "config.yaml", "Path to configuration file")
	rootCmd.AddCommand(runCmd)
}
