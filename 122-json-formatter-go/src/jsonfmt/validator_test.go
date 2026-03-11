package jsonfmt

import (
	"testing"
)

func TestValidate(t *testing.T) {
	tests := []struct {
		name    string
		input   []byte
		wantErr bool
	}{
		{
			name:    "Valid JSON",
			input:   []byte(`{"key": "value"}`),
			wantErr: false,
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
			if err := Validate(tt.input); (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestValidateSchema(t *testing.T) {
	schema := []byte(`{
		"type": "object",
		"properties": {
			"name": {"type": "string"},
			"age": {"type": "integer"}
		},
		"required": ["name"]
	}`)

	tests := []struct {
		name    string
		input   []byte
		schema  []byte
		wantErr bool
	}{
		{
			name:    "Valid Schema Match",
			input:   []byte(`{"name": "John", "age": 30}`),
			schema:  schema,
			wantErr: false,
		},
		{
			name:    "Invalid Schema Match (Type)",
			input:   []byte(`{"name": "John", "age": "30"}`),
			schema:  schema,
			wantErr: true,
		},
		{
			name:    "Invalid Schema Match (Missing Required)",
			input:   []byte(`{"age": 30}`),
			schema:  schema,
			wantErr: true,
		},
		{
			name:    "Invalid Schema Syntax",
			input:   []byte(`{"name": "John"}`),
			schema:  []byte(`{"type":`),
			wantErr: true,
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := ValidateSchema(tt.input, tt.schema); (err != nil) != tt.wantErr {
				t.Errorf("ValidateSchema() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
