package cmd

import (
	"encoding/json"
	"fmt"
	"os"

	"github.com/generic/yaml-merger/src/merger"
	"github.com/spf13/cobra"
	"gopkg.in/yaml.v3"
)

var (
	outputFormat string
	arrayMode    string
	setOverrides []string
)

var rootCmd = &cobra.Command{
	Use:   "yaml-merger [files...]",
	Short: "Deep merge multiple YAML files",
	Long: `Deep merge multiple YAML files with precedence control.
Supports array append/replace modes, path-based overrides, and outputs merged YAML or JSON.`,
	Args: cobra.MinimumNArgs(1),
	RunE: func(cmd *cobra.Command, args []string) error {
		// Validate flags
		if outputFormat != "yaml" && outputFormat != "json" {
			return fmt.Errorf("invalid output format: %s (must be 'yaml' or 'json')", outputFormat)
		}

		var strategy merger.ArrayStrategy
		switch arrayMode {
		case "append":
			strategy = merger.ArrayAppend
		case "replace":
			strategy = merger.ArrayReplace
		default:
			return fmt.Errorf("invalid array mode: %s (must be 'append' or 'replace')", arrayMode)
		}

		// Create merger
		m := merger.NewMerger(strategy)

		// Run merge
		result, err := m.MergeFiles(args, setOverrides)
		if err != nil {
			return fmt.Errorf("merge failed: %w", err)
		}

		// Output
		var output []byte
		if outputFormat == "json" {
			output, err = json.MarshalIndent(result, "", "  ")
		} else {
			output, err = yaml.Marshal(result)
		}

		if err != nil {
			return fmt.Errorf("failed to marshal output: %w", err)
		}

		fmt.Println(string(output))
		return nil
	},
}

// Execute executes the root command.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		os.Exit(1)
	}
}

func init() {
	rootCmd.Flags().StringVarP(&outputFormat, "output", "o", "yaml", "Output format (yaml or json)")
	rootCmd.Flags().StringVarP(&arrayMode, "array-mode", "a", "append", "Array merge strategy (append or replace)")
	rootCmd.Flags().StringArrayVarP(&setOverrides, "set", "s", []string{}, "Set path-based overrides (e.g. --set key.subkey=value)")
}
