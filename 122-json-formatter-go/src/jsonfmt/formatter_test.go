package jsonfmt

import (
	"bytes"
	"testing"
)

func TestFormat(t *testing.T) {
	tests := []struct {
		name    string
		input   []byte
		indent  string
		want    []byte
		wantErr bool
	}{
		{
			name:   "Simple JSON",
			input:  []byte(`{"key":"value"}`),
			indent: "  ",
			want:   []byte("{\n  \"key\": \"value\"\n}"),
		},
		{
			name:   "Nested JSON",
			input:  []byte(`{"a":{"b":1}}`),
			indent: "  ",
			want:   []byte("{\n  \"a\": {\n    \"b\": 1\n  }\n}"),
		},
		{
			name:   "Custom Indent",
			input:  []byte(`{"key":"value"}`),
			indent: "\t",
			want:   []byte("{\n\t\"key\": \"value\"\n}"),
		},
		{
			name:    "Invalid JSON",
			input:   []byte(`{"key":`),
			indent:  "  ",
			wantErr: true,
		},
		{
			name:    "Empty Input",
			input:   []byte(``),
			indent:  "  ",
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Format(tt.input, tt.indent)
			if (err != nil) != tt.wantErr {
				t.Errorf("Format() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr && !bytes.Equal(got, tt.want) {
				t.Errorf("Format() = %s, want %s", got, tt.want)
			}
		})
	}
}
