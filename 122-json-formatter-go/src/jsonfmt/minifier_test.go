package jsonfmt

import (
	"bytes"
	"testing"
)

func TestMinify(t *testing.T) {
	tests := []struct {
		name    string
		input   []byte
		want    []byte
		wantErr bool
	}{
		{
			name:   "Simple JSON",
			input:  []byte(`{
  "key": "value"
}`),
			want:   []byte(`{"key":"value"}`),
		},
		{
			name:   "Nested JSON",
			input:  []byte(`{
  "a": {
    "b": 1
  }
}`),
			want:   []byte(`{"a":{"b":1}}`),
		},
		{
			name:    "Invalid JSON",
			input:   []byte(`{"key":`),
			wantErr: true,
		},
		{
			name:    "Empty Input",
			input:   []byte(``),
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Minify(tt.input)
			if (err != nil) != tt.wantErr {
				t.Errorf("Minify() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr && !bytes.Equal(got, tt.want) {
				t.Errorf("Minify() = %s, want %s", got, tt.want)
			}
		})
	}
}
