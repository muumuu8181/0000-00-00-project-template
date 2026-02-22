package model

import (
	"time"
)

// RecordType represents a DNS record type.
type RecordType string

const (
	RecordTypeA     RecordType = "A"
	RecordTypeAAAA  RecordType = "AAAA"
	RecordTypeMX    RecordType = "MX"
	RecordTypeTXT   RecordType = "TXT"
	RecordTypeCNAME RecordType = "CNAME"
	RecordTypeNS    RecordType = "NS"
)

// DNSResult represents the result of a DNS resolution for a single domain.
type DNSResult struct {
	Domain    string                `json:"domain"`
	Records   map[RecordType][]string `json:"records,omitempty"`
	Errors    map[RecordType]string   `json:"errors,omitempty"`
	Timestamp time.Time             `json:"timestamp"`
	Duration  time.Duration         `json:"duration"`
}

// NewDNSResult creates a new DNSResult instance.
func NewDNSResult(domain string) *DNSResult {
	return &DNSResult{
		Domain:    domain,
		Records:   make(map[RecordType][]string),
		Errors:    make(map[RecordType]string),
		Timestamp: time.Now(),
	}
}
