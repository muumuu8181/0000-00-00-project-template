package jsonfmt

import (
	"bytes"
	"testing"
)

func TestExtract(t *testing.T) {
	jsonInput := []byte(`{
		"a": {
			"b": [
				{"c": 1},
				{"c": 2}
			]
		},
		"x": "value"
	}`)

	tests := []struct {
		name    string
		input   []byte
		path    string
		want    []byte
		wantErr bool
	}{
		{
			name:  "Root",
			input: jsonInput,
			path:  "",
			want:  jsonInput, // Should return original input (whitespace might differ if remarshaled, but here we return input directly in implementation if path is empty)
		},
		{
			name:  "Simple Key",
			input: jsonInput,
			path:  "x",
			want:  []byte(`"value"`),
		},
		{
			name:  "Nested Key",
			input: jsonInput,
			path:  "a.b",
			want:  []byte(`[{"c":1},{"c":2}]`),
		},
		{
			name:  "Array Index",
			input: jsonInput,
			path:  "a.b.0",
			want:  []byte(`{"c":1}`),
		},
		{
			name:  "Deep Key",
			input: jsonInput,
			path:  "a.b.1.c",
			want:  []byte(`2`),
		},
		{
			name:    "Key Not Found",
			input:   jsonInput,
			path:    "z",
			wantErr: true,
		},
		{
			name:    "Index Out of Bounds",
			input:   jsonInput,
			path:    "a.b.5",
			wantErr: true,
		},
		{
			name:    "Not an Array",
			input:   jsonInput,
			path:    "a.b.0.c.d", // c is number 1, not object/array
			wantErr: true,
		},
		{
			name:    "Invalid Path (Non-int index)",
			input:   jsonInput,
			path:    "a.b.foo",
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Extract(tt.input, tt.path)
			if (err != nil) != tt.wantErr {
				t.Errorf("Extract() error = %v, wantErr %v", err, tt.wantErr)
				return
			}
			if !tt.wantErr {
				// Normalize JSON for comparison
				gotCompact, _ := Minify(got)
				wantCompact, _ := Minify(tt.want)
				if !bytes.Equal(gotCompact, wantCompact) {
					t.Errorf("Extract() = %s, want %s", got, tt.want)
				}
			}
		})
	}
}
