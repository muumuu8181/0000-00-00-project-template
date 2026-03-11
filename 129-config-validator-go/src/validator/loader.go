package validator

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/pelletier/go-toml/v2"
	"gopkg.in/yaml.v3"
)

// LoadConfig loads a configuration file based on its extension.
// Supported extensions: .json, .yaml, .yml, .toml
func LoadConfig(path string) (interface{}, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("failed to read file %s: %w", path, err)
	}

	ext := strings.ToLower(filepath.Ext(path))
	var config interface{}

	switch ext {
	case ".json":
		if err := json.Unmarshal(data, &config); err != nil {
			return nil, fmt.Errorf("failed to parse JSON: %w", err)
		}
	case ".yaml", ".yml":
		if err := yaml.Unmarshal(data, &config); err != nil {
			return nil, fmt.Errorf("failed to parse YAML: %w", err)
		}
		// Convert map[interface{}]interface{} to map[string]interface{} recursively
		// YAML v3 usually handles this well but let's be safe if keys are not strings
		config = convertMapKeysToStrings(config)
	case ".toml":
		if err := toml.Unmarshal(data, &config); err != nil {
			return nil, fmt.Errorf("failed to parse TOML: %w", err)
		}
	default:
		return nil, fmt.Errorf("unsupported file extension: %s", ext)
	}

	return config, nil
}

// convertMapKeysToStrings ensures that all map keys are strings.
// This is necessary because some YAML parsers might produce map[interface{}]interface{}.
// yaml.v3 usually produces map[string]interface{} for string keys, but explicit conversion is safer for generic usage.
func convertMapKeysToStrings(i interface{}) interface{} {
	switch x := i.(type) {
	case map[interface{}]interface{}:
		m := map[string]interface{}{}
		for k, v := range x {
			m[fmt.Sprintf("%v", k)] = convertMapKeysToStrings(v)
		}
		return m
	case map[string]interface{}:
		for k, v := range x {
			x[k] = convertMapKeysToStrings(v)
		}
		return x
	case []interface{}:
		for i, v := range x {
			x[i] = convertMapKeysToStrings(v)
		}
		return x
	default:
		return x
	}
}
