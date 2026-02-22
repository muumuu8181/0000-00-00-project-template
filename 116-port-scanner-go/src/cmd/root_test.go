package cmd

import (
	"reflect"
	"testing"
)

func TestParsePorts(t *testing.T) {
	tests := []struct {
		input    string
		expected []int
		wantErr  bool
	}{
		{"80", []int{80}, false},
		{"80,443", []int{80, 443}, false},
		{"100-102", []int{100, 101, 102}, false},
		{"80,100-102", []int{80, 100, 101, 102}, false},
		{"80, 80", []int{80}, false}, // Unique with space
		{" 80 , 443 ", []int{80, 443}, false}, // Spaces
		{" 100 - 102 ", []int{100, 101, 102}, false}, // Range with spaces
		{"65536", nil, true},       // Out of range
		{"0", nil, true},           // Out of range
		{"100-99", nil, true},      // Invalid range
		{"abc", nil, true},         // Invalid input
	}

	for _, tt := range tests {
		got, err := parsePorts(tt.input)
		if (err != nil) != tt.wantErr {
			t.Errorf("parsePorts(%q) error = %v, wantErr %v", tt.input, err, tt.wantErr)
			continue
		}
		if !reflect.DeepEqual(got, tt.expected) {
			t.Errorf("parsePorts(%q) = %v, want %v", tt.input, got, tt.expected)
		}
	}
}
