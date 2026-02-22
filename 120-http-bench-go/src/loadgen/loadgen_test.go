package loadgen

import (
	"reflect"
	"testing"
)

func TestSplitHeader(t *testing.T) {
	tests := []struct {
		input    string
		expected []string
	}{
		{"Key:Value", []string{"Key", "Value"}},
		{"Key: Value", []string{"Key", "Value"}},
		{"Key:  Value ", []string{"Key", " Value "}}, // trim only leading space
		{"Key: Value:WithColon", []string{"Key", "Value:WithColon"}},
		{"Invalid", nil},
	}

	for _, tt := range tests {
		got := splitHeader(tt.input)
		if !reflect.DeepEqual(got, tt.expected) {
			t.Errorf("splitHeader(%q) = %v, want %v", tt.input, got, tt.expected)
		}
	}
}
