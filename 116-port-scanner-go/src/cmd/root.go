package cmd

import (
	"fmt"
	"os"
	"strconv"
	"strings"

	"github.com/spf13/cobra"
	"github.com/user/116-port-scanner-go/src/model"
	"github.com/user/116-port-scanner-go/src/output"
	"github.com/user/116-port-scanner-go/src/scanner"
)

var (
	host        string
	portsStr    string
	protocol    string
	timeout     int
	concurrency int
	format      string
)

var rootCmd = &cobra.Command{
	Use:   "portscanner",
	Short: "Fast concurrent TCP/UDP port scanner",
	Long: `A fast concurrent port scanner written in Go.
Supports TCP/UDP scanning, service fingerprinting, banner grabbing,
and multiple output formats (JSON, CSV, Text).`,
	RunE: func(cmd *cobra.Command, args []string) error {
		if host == "" {
			return fmt.Errorf("host is required")
		}

		ports, err := parsePorts(portsStr)
		if err != nil {
			return fmt.Errorf("invalid ports: %w", err)
		}

		if protocol != "tcp" && protocol != "udp" {
			return fmt.Errorf("protocol must be tcp or udp")
		}

		if timeout <= 0 {
			return fmt.Errorf("timeout must be positive")
		}

		if concurrency <= 0 {
			return fmt.Errorf("concurrency must be positive")
		}

		config := model.ScanConfig{
			Host:        host,
			Ports:       ports,
			Protocol:    protocol,
			Timeout:     timeout,
			Concurrency: concurrency,
		}

		fmt.Fprintf(os.Stderr, "Scanning %s (%d ports) with %d workers...\n", host, len(ports), concurrency)

		s := scanner.NewScanner(config)
		results := s.Scan()

		return output.FormatResults(os.Stdout, results, format)
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}

func init() {
	rootCmd.Flags().StringVar(&host, "host", "", "Target host to scan")
	rootCmd.Flags().StringVarP(&portsStr, "ports", "p", "1-1024", "Ports to scan (e.g. 80,443,1000-2000)")
	rootCmd.Flags().StringVar(&protocol, "protocol", "tcp", "Protocol to use (tcp or udp)")
	rootCmd.Flags().IntVarP(&timeout, "timeout", "t", 1000, "Timeout in milliseconds")
	rootCmd.Flags().IntVarP(&concurrency, "concurrency", "c", 100, "Number of concurrent workers")
	rootCmd.Flags().StringVarP(&format, "format", "f", "text", "Output format (text, json, csv)")

	rootCmd.MarkFlagRequired("host")
}

func parsePorts(s string) ([]int, error) {
	var ports []int
	parts := strings.Split(s, ",")

	for _, part := range parts {
		part = strings.TrimSpace(part)
		if part == "" {
			continue
		}

		if strings.Contains(part, "-") {
			rangeParts := strings.Split(part, "-")
			if len(rangeParts) != 2 {
				return nil, fmt.Errorf("invalid range: %s", part)
			}
			start, err := strconv.Atoi(strings.TrimSpace(rangeParts[0]))
			if err != nil {
				return nil, err
			}
			end, err := strconv.Atoi(strings.TrimSpace(rangeParts[1]))
			if err != nil {
				return nil, err
			}
			if start > end {
				return nil, fmt.Errorf("start port > end port: %s", part)
			}
			if start < 1 || end > 65535 {
				return nil, fmt.Errorf("ports must be between 1 and 65535: %s", part)
			}
			for i := start; i <= end; i++ {
				ports = append(ports, i)
			}
		} else {
			port, err := strconv.Atoi(part)
			if err != nil {
				return nil, err
			}
			if port < 1 || port > 65535 {
				return nil, fmt.Errorf("port must be between 1 and 65535: %d", port)
			}
			ports = append(ports, port)
		}
	}
	return uniqueInts(ports), nil
}

func uniqueInts(input []int) []int {
	u := make([]int, 0, len(input))
	m := make(map[int]bool)
	for _, val := range input {
		if !m[val] {
			m[val] = true
			u = append(u, val)
		}
	}
	return u
}
