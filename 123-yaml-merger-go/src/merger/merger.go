package merger

import (
	"encoding/json"
	"fmt"
	"os"
	"reflect"
	"strings"

	"gopkg.in/yaml.v3"
)

// ArrayStrategy defines how to handle array collisions
type ArrayStrategy string

const (
	// ArrayReplace replaces the target array with the source array
	ArrayReplace ArrayStrategy = "replace"
	// ArrayAppend appends the source array to the target array
	ArrayAppend ArrayStrategy = "append"
)

// Merger handles the merging of YAML data
type Merger struct {
	ArrayStrategy ArrayStrategy
}

// NewMerger creates a new Merger instance
func NewMerger(strategy ArrayStrategy) *Merger {
	return &Merger{
		ArrayStrategy: strategy,
	}
}

// MergeFiles reads multiple YAML files and merges them into a single map
func (m *Merger) MergeFiles(filepaths []string, overrides []string) (map[string]interface{}, error) {
	result := make(map[string]interface{})

	for _, path := range filepaths {
		content, err := os.ReadFile(path)
		if err != nil {
			return nil, fmt.Errorf("failed to read file %s: %w", path, err)
		}

		var current map[string]interface{}
		if err := yaml.Unmarshal(content, &current); err != nil {
			return nil, fmt.Errorf("failed to parse YAML from %s: %w", path, err)
		}

		if err := m.DeepMerge(result, current); err != nil {
			return nil, fmt.Errorf("failed to merge %s: %w", path, err)
		}
	}

	if err := m.ApplyOverrides(result, overrides); err != nil {
		return nil, fmt.Errorf("failed to apply overrides: %w", err)
	}

	return result, nil
}

// DeepMerge merges source into target
func (m *Merger) DeepMerge(target, source map[string]interface{}) error {
	for key, sourceVal := range source {
		targetVal, exists := target[key]
		if !exists {
			target[key] = sourceVal
			continue
		}

		// Use reflect to check types
		tVal := reflect.ValueOf(targetVal)
		sVal := reflect.ValueOf(sourceVal)

		if tVal.Kind() == reflect.Map && sVal.Kind() == reflect.Map {
			// Both are maps, recurse
			tParams, ok1 := targetVal.(map[string]interface{})
			sParams, ok2 := sourceVal.(map[string]interface{})
			if ok1 && ok2 {
				if err := m.DeepMerge(tParams, sParams); err != nil {
					return err
				}
				continue
			}
			// If map types are not exactly map[string]interface{}, we might need more complex handling
			// But for now, yaml.v3 usually gives map[string]interface{}
		}

		if tVal.Kind() == reflect.Slice && sVal.Kind() == reflect.Slice {
			// Both are slices (arrays)
			if m.ArrayStrategy == ArrayAppend {
				// Append source to target
				// We need to convert to []interface{} to append generic slices
				tSlice, ok1 := targetVal.([]interface{})
				sSlice, ok2 := sourceVal.([]interface{})
				if ok1 && ok2 {
					target[key] = append(tSlice, sSlice...)
					continue
				}
			}
			// If Replace, or if append failed due to typing, just fall through to replace
		}

		// Default: overwrite target with source
		target[key] = sourceVal
	}
	return nil
}

// ApplyOverrides applies dot-notation overrides to the map
// format: "key.subkey=value"
func (m *Merger) ApplyOverrides(target map[string]interface{}, overrides []string) error {
	for _, override := range overrides {
		parts := strings.SplitN(override, "=", 2)
		if len(parts) != 2 {
			return fmt.Errorf("invalid override format: %s (expected key=value)", override)
		}
		path := parts[0]
		rawVal := parts[1]

		// Parse value (try JSON first, else string)
		var val interface{}
		if err := json.Unmarshal([]byte(rawVal), &val); err != nil {
			val = rawVal // fallback to string
		}

		// If it looks like a number but was unmarshaled as float64 by JSON,
		// that's fine for interface{}.

		if err := m.setPath(target, path, val); err != nil {
			return fmt.Errorf("failed to set path %s: %w", path, err)
		}
	}
	return nil
}

func (m *Merger) setPath(target map[string]interface{}, path string, value interface{}) error {
	keys := strings.Split(path, ".")
	current := target

	for i, key := range keys {
		// Check for array index notation "key[index]"
		// Note: This implementation currently simplifies to just map keys.
		// Implementing full array index support (e.g. servers[0].port) is complex
		// and might be out of scope for a "simple" path override unless requested.
		// The prompt says "path-based overrides". I will stick to map keys for now
		// unless I see a clear need for array indexing.
		// Wait, "path-based overrides" is generic. Let's stick to map traversal.

		if i == len(keys)-1 {
			current[key] = value
			return nil
		}

		next, exists := current[key]
		if !exists {
			// Create intermediate map
			newMap := make(map[string]interface{})
			current[key] = newMap
			current = newMap
			continue
		}

		nextMap, ok := next.(map[string]interface{})
		if !ok {
			return fmt.Errorf("path segment '%s' is not a map", key)
		}
		current = nextMap
	}
	return nil
}

// ConvertToMap converts an interface (potentially map[interface{}]interface{}) to map[string]interface{}
// This is sometimes needed if yaml unmarshals weirdly, though v3 is usually good.
// Keeping it simple for now.
