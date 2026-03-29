package model

// ScanResult represents the result of a single port scan.
type ScanResult struct {
	Port    int    `json:"port"`
	Protocol string `json:"protocol"`
	State   string `json:"state"`
	Service string `json:"service"`
	Banner  string `json:"banner,omitempty"`
}

// ScanConfig holds the configuration for a scan job.
type ScanConfig struct {
	Host        string
	Ports       []int
	Protocol    string
	Timeout     int // milliseconds
	Concurrency int
}
