package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
	"129-config-validator-go/src/validator"
)

var (
	configPath    string
	schemaPath    string
	profileName   string
	validatorName string
)

var validateCmd = &cobra.Command{
	Use:   "validate",
	Short: "Validate a configuration file",
	Long: `Validate a configuration file (JSON/YAML/TOML) against a JSON schema
or a registered custom Go struct validator.`,
	Example: `  config-validator validate --config config.yaml --schema schema.json
  config-validator validate --config config.yaml --profile dev --schema schema.json
  config-validator validate --config config.yaml --validator example-config`,
	Run: func(cmd *cobra.Command, args []string) {
		if schemaPath == "" && validatorName == "" {
			fmt.Fprintln(os.Stderr, "Error: Either --schema or --validator must be provided.")
			_ = cmd.Usage()
			os.Exit(1)
		}

		opts := validator.ValidateOptions{
			ConfigPath:    configPath,
			SchemaPath:    schemaPath,
			Profile:       profileName,
			ValidatorName: validatorName,
		}

		errors, err := validator.RunValidation(opts)
		if err != nil {
			fmt.Fprintf(os.Stderr, "Error during validation execution: %v\n", err)
			os.Exit(2)
		}

		if len(errors) > 0 {
			fmt.Println("Validation failed with the following errors:")
			for _, e := range errors {
				fmt.Printf(" - %s\n", e)
			}
			os.Exit(1)
		}

		fmt.Println("Validation successful! ✅")
	},
}

func init() {
	rootCmd.AddCommand(validateCmd)

	validateCmd.Flags().StringVarP(&configPath, "config", "c", "", "Path to the configuration file (required)")
	_ = validateCmd.MarkFlagRequired("config")

	validateCmd.Flags().StringVarP(&schemaPath, "schema", "s", "", "Path to the JSON schema file")
	validateCmd.Flags().StringVarP(&profileName, "profile", "p", "", "Profile/Environment key to validate (e.g. 'development')")
	validateCmd.Flags().StringVarP(&validatorName, "validator", "v", "", "Name of the custom struct validator to use")
}
