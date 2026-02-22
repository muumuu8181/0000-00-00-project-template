package validator

import (
	"encoding/json"
	"fmt"
	"github.com/go-playground/validator/v10"
)

// CustomValidator defines the interface for struct-based validators
type CustomValidator interface {
	Name() string
	Validate(config interface{}) ([]string, error)
}

// Registry holds the available custom validators
var Registry = make(map[string]CustomValidator)

// Register adds a validator to the registry
func Register(v CustomValidator) {
	Registry[v.Name()] = v
}

// ExampleConfigValidator is a sample implementation
type ExampleConfigValidator struct {
	validate *validator.Validate
}

// NewExampleConfigValidator creates a new instance
func NewExampleConfigValidator() *ExampleConfigValidator {
	return &ExampleConfigValidator{
		validate: validator.New(),
	}
}

func (v *ExampleConfigValidator) Name() string {
	return "example-config"
}

// ExampleConfig represents the structure we want to validate
type ExampleConfig struct {
	AppName string `json:"app_name" validate:"required"`
	Port    int    `json:"port" validate:"required,min=1,max=65535"`
	Debug   bool   `json:"debug"`
}

func (v *ExampleConfigValidator) Validate(config interface{}) ([]string, error) {
	// 1. Convert generic config to ExampleConfig struct using JSON roundtrip
	// This is a simple way to map map[string]interface{} to a struct without extra dependencies like mapstructure.
	jsonBytes, err := json.Marshal(config)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal config for conversion: %w", err)
	}

	var target ExampleConfig
	if err := json.Unmarshal(jsonBytes, &target); err != nil {
		return nil, fmt.Errorf("failed to unmarshal into ExampleConfig: %w", err)
	}

	// 2. Validate using go-playground/validator
	err = v.validate.Struct(target)
	if err != nil {
		var errors []string
		if validationErrors, ok := err.(validator.ValidationErrors); ok {
			for _, ve := range validationErrors {
				errors = append(errors, fmt.Sprintf("field '%s' failed validation '%s' (val: %v)", ve.Field(), ve.Tag(), ve.Value()))
			}
			return errors, nil
		}
		return nil, err
	}

	return nil, nil
}

func init() {
	Register(NewExampleConfigValidator())
}
