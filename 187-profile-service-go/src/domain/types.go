package domain

import (
	"encoding/json"
	"time"
)

// Tenant represents a customer/organization that has a specific profile schema.
type Tenant struct {
	ID        string          `json:"id" db:"id"`
	Name      string          `json:"name" db:"name"`
	Schema    json.RawMessage `json:"schema" db:"schema_json"` // JSON Schema for profile data
	CreatedAt time.Time       `json:"created_at" db:"created_at"`
}

// Profile represents a user's profile within a tenant.
type Profile struct {
	ID          string          `json:"id" db:"id"`
	TenantID    string          `json:"tenant_id" db:"tenant_id"`
	UserID      string          `json:"user_id" db:"user_id"`
	Handle      string          `json:"handle" db:"handle"`
	Data        json.RawMessage `json:"data" db:"data_json"`               // Validated against Tenant.Schema
	Preferences json.RawMessage `json:"preferences" db:"preferences_json"` // User preferences
	AvatarURL   string          `json:"avatar_url" db:"avatar_url"`
	CreatedAt   time.Time       `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at" db:"updated_at"`
}
