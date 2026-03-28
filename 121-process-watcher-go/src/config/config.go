package config

import (
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"
)

// Config holds the configuration for the process watcher.
type Config struct {
	ProcessName  string   `json:"process_name"`
	Command      string   `json:"command"`
	Args         []string `json:"args"`
	WatchFiles   []string `json:"watch_files"`
	RestartDelay int      `json:"restart_delay"` // in seconds
	MaxRestarts  int      `json:"max_restarts"`
	WebhookURL   string   `json:"webhook_url"`
}

// LoadConfig reads configuration from a file and overrides with environment variables.
func LoadConfig(path string) (*Config, error) {
	// Default configuration
	cfg := &Config{
		RestartDelay: 5,
		MaxRestarts:  3,
	}

	// Load from file if path is provided
	if path != "" {
		file, err := os.ReadFile(path)
		if err != nil {
			// If path was explicitly provided, error out.
			// If it's just a default check and file doesn't exist, we might want to continue,
			// but here we assume if LoadConfig is called with a path, it must exist.
			return nil, fmt.Errorf("failed to read config file: %w", err)
		}
		if err := json.Unmarshal(file, cfg); err != nil {
			return nil, fmt.Errorf("failed to parse config file: %w", err)
		}
	}

	// Override with Environment Variables
	if val := os.Getenv("PROCESS_NAME"); val != "" {
		cfg.ProcessName = val
	}
	if val := os.Getenv("COMMAND"); val != "" {
		cfg.Command = val
	}
	if val := os.Getenv("ARGS"); val != "" {
		// Simple space separation for arguments in env var
		cfg.Args = strings.Fields(val)
	}
	if val := os.Getenv("WATCH_FILES"); val != "" {
		// Comma separated list for watch files
		parts := strings.Split(val, ",")
		var files []string
		for _, p := range parts {
			if trimmed := strings.TrimSpace(p); trimmed != "" {
				files = append(files, trimmed)
			}
		}
		cfg.WatchFiles = files
	}
	if val := os.Getenv("RESTART_DELAY"); val != "" {
		if i, err := strconv.Atoi(val); err == nil {
			cfg.RestartDelay = i
		}
	}
	if val := os.Getenv("MAX_RESTARTS"); val != "" {
		if i, err := strconv.Atoi(val); err == nil {
			cfg.MaxRestarts = i
		}
	}
	if val := os.Getenv("WEBHOOK_URL"); val != "" {
		cfg.WebhookURL = val
	}

	return cfg, nil
}
