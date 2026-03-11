package config

import (
	"fmt"
	"os"
	"time"

	"gopkg.in/yaml.v3"
)

type Config struct {
	Jobs    []JobConfig `yaml:"jobs"`
	Global  GlobalConfig `yaml:"global"`
}

type GlobalConfig struct {
	WebhookURL string `yaml:"webhook_url"`
}

type JobConfig struct {
	Name            string        `yaml:"name"`
	Schedule        string        `yaml:"schedule"`
	Command         string        `yaml:"command"`
	Args            []string      `yaml:"args"`
	Timeout         time.Duration `yaml:"timeout"`
	WebhookURL      string        `yaml:"webhook_url"`
	PreventOverlap  bool          `yaml:"prevent_overlap"`
}

// LoadConfig reads configuration from a file.
func LoadConfig(filepath string) (*Config, error) {
	data, err := os.ReadFile(filepath)
	if err != nil {
		return nil, fmt.Errorf("failed to read config file: %w", err)
	}

	var config Config
	if err := yaml.Unmarshal(data, &config); err != nil {
		return nil, fmt.Errorf("failed to parse config file: %w", err)
	}

	if err := validateConfig(&config); err != nil {
		return nil, err
	}

	return &config, nil
}

func validateConfig(cfg *Config) error {
	for i, job := range cfg.Jobs {
		if job.Name == "" {
			return fmt.Errorf("job at index %d is missing a name", i)
		}
		if job.Schedule == "" {
			return fmt.Errorf("job '%s' is missing a schedule", job.Name)
		}
		if job.Command == "" {
			return fmt.Errorf("job '%s' is missing a command", job.Name)
		}
		if job.Timeout <= 0 {
			// Set default timeout if not specified or invalid? Or enforce explicit?
			// Let's set a default of 1 hour if not specified to prevent indefinite hangs
			cfg.Jobs[i].Timeout = 1 * time.Hour
		}
	}
	return nil
}
