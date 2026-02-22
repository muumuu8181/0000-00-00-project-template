package config

import (
	"fmt"
	"os"
)

// Config holds the application configuration.
type Config struct {
	LogFile     string
	TargetURL   string
	LogLevel    string
	FilterRegex string
	ShipMode    string // http, file, syslog
	OutputFile  string
	SyslogAddr  string
}

// NewConfig creates a new Config instance with default values from environment variables.
func NewConfig() *Config {
	return &Config{
		LogFile:     os.Getenv("LOG_FILE"),
		TargetURL:   os.Getenv("TARGET_URL"),
		LogLevel:    getEnv("LOG_LEVEL", "INFO"),
		FilterRegex: os.Getenv("FILTER_REGEX"),
		ShipMode:    getEnv("SHIP_MODE", "http"),
		OutputFile:  os.Getenv("OUTPUT_FILE"),
		SyslogAddr:  os.Getenv("SYSLOG_ADDR"),
	}
}

// Validate checks if the configuration is valid.
func (c *Config) Validate() error {
	if c.LogFile == "" {
		return fmt.Errorf("log file path is required")
	}
	if c.ShipMode == "http" && c.TargetURL == "" {
		return fmt.Errorf("target URL is required for http mode")
	}
	if c.ShipMode == "file" && c.OutputFile == "" {
		return fmt.Errorf("output file path is required for file mode")
	}
	if c.ShipMode == "syslog" && c.SyslogAddr == "" {
		return fmt.Errorf("syslog address is required for syslog mode")
	}
	return nil
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}
