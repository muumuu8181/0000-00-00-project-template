package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "config-validator",
	Short: "A tool to validate configuration files",
	Long: `config-validator is a CLI tool to validate YAML, JSON, and TOML configuration files
against JSON Schemas or custom Go struct validators.`,
}

func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
