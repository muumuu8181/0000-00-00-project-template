package cmd

import (
	"fmt"
	"io"
	"os"

	"122-json-formatter-go/src/jsonfmt"

	"github.com/fatih/color"
	"github.com/spf13/cobra"
)

var (
	indentFlag  string
	minifyFlag  bool
	colorFlag   bool
	extractFlag string
	schemaFlag  string
)

var rootCmd = &cobra.Command{
	Use:   "jsonfmt [file]",
	Short: "Format, validate, minify, and colorize JSON",
	Long: `jsonfmt is a CLI tool to format, validate, minify, and colorize JSON from stdin or file.
It supports jq-like field extraction (dot notation), pretty print with custom indent, and schema validation.`,
	Args: cobra.MaximumNArgs(1),
	RunE: func(cmd *cobra.Command, args []string) error {
		var input []byte
		var err error

		// Read Input
		if len(args) > 0 {
			input, err = os.ReadFile(args[0])
			if err != nil {
				return fmt.Errorf("failed to read file: %w", err)
			}
		} else {
			stat, _ := os.Stdin.Stat()
			if (stat.Mode() & os.ModeCharDevice) != 0 {
				// If no args and no stdin pipe, show help
				return cmd.Help()
			}
			input, err = io.ReadAll(os.Stdin)
			if err != nil {
				return fmt.Errorf("failed to read stdin: %w", err)
			}
		}

		if len(input) == 0 {
			return fmt.Errorf("empty input")
		}

		// Validation (Schema or Syntax)
		if schemaFlag != "" {
			schemaBytes, err := os.ReadFile(schemaFlag)
			if err != nil {
				return fmt.Errorf("failed to read schema file: %w", err)
			}
			if err := jsonfmt.ValidateSchema(input, schemaBytes); err != nil {
				return err
			}
		} else {
			// Always validate syntax at least
			if err := jsonfmt.Validate(input); err != nil {
				return err
			}
		}

		// Extraction
		if extractFlag != "" {
			input, err = jsonfmt.Extract(input, extractFlag)
			if err != nil {
				return fmt.Errorf("extraction failed: %w", err)
			}
		}

		// Formatting / Minifying
		if minifyFlag {
			input, err = jsonfmt.Minify(input)
			if err != nil {
				return fmt.Errorf("minify failed: %w", err)
			}
		} else {
			// Default is pretty print
			input, err = jsonfmt.Format(input, indentFlag)
			if err != nil {
				return fmt.Errorf("format failed: %w", err)
			}
		}

		// Colorizing logic
		shouldColor := false
		if cmd.Flags().Changed("color") {
			shouldColor = colorFlag
		} else {
			// Auto-detect TTY
			fileInfo, _ := os.Stdout.Stat()
			if (fileInfo.Mode() & os.ModeCharDevice) != 0 {
				shouldColor = true
			}
		}

		if shouldColor {
			color.NoColor = false
			input, err = jsonfmt.Colorize(input)
			if err != nil {
				return fmt.Errorf("colorize failed: %w", err)
			}
		} else {
            // Explicitly disable color if not requested, just in case
            color.NoColor = true
        }

		fmt.Println(string(input))
		return nil
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		os.Exit(1)
	}
}

func init() {
	rootCmd.Flags().StringVarP(&indentFlag, "indent", "i", "  ", "indent string (default 2 spaces)")
	rootCmd.Flags().BoolVarP(&minifyFlag, "minify", "m", false, "minify output")
	rootCmd.Flags().BoolVarP(&colorFlag, "color", "c", false, "colorize output (auto-detected if omitted)")
	rootCmd.Flags().StringVarP(&extractFlag, "extract", "e", "", "extract value by path (e.g. key.0.subkey)")
	rootCmd.Flags().StringVarP(&schemaFlag, "schema", "s", "", "validate against JSON schema file")
}
