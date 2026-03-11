package validator

import (
	"fmt"
)

// ValidateOptions holds options for validation
type ValidateOptions struct {
	ConfigPath    string
	SchemaPath    string
	ValidatorName string
	Profile       string
}

// RunValidation executes the validation based on options
func RunValidation(opts ValidateOptions) ([]string, error) {
	// 1. Load Config
	config, err := LoadConfig(opts.ConfigPath)
	if err != nil {
		return nil, fmt.Errorf("failed to load config: %w", err)
	}

	// 2. Extract Profile if specified
	if opts.Profile != "" {
		m, ok := config.(map[string]interface{})
		if !ok {
			return nil, fmt.Errorf("config root must be a map to support profiles")
		}

		subConfig, ok := m[opts.Profile]
		if !ok {
			return nil, fmt.Errorf("profile '%s' not found in config", opts.Profile)
		}
		config = subConfig
	}

	// 3. Validate
	if opts.SchemaPath != "" {
		return ValidateWithSchema(config, opts.SchemaPath)
	}

	if opts.ValidatorName != "" {
		v, ok := Registry[opts.ValidatorName]
		if !ok {
			return nil, fmt.Errorf("unknown validator: %s", opts.ValidatorName)
		}
		return v.Validate(config)
	}

	return nil, fmt.Errorf("either schema path or validator name must be provided")
}
