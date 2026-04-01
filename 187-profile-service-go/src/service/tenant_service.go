package service

import (
	"encoding/json"
	"fmt"
	"strings"
	"time"

	"187-profile-service-go/src/domain"
	"187-profile-service-go/src/repository"

	"github.com/google/uuid"
	"github.com/santhosh-tekuri/jsonschema/v5"
)

// TenantService handles business logic related to tenants.
type TenantService struct {
	Repo *repository.TenantRepository
}

// NewTenantService creates a new instance of TenantService.
func NewTenantService(repo *repository.TenantRepository) *TenantService {
	return &TenantService{Repo: repo}
}

// CreateTenant creates a new tenant with the provided name and JSON schema.
// It validates the schema before saving.
func (s *TenantService) CreateTenant(name string, schemaJSON string) (*domain.Tenant, error) {
	if name == "" {
		return nil, fmt.Errorf("tenant name is required")
	}

	// Validate JSON schema format
	compiler := jsonschema.NewCompiler()
	if err := compiler.AddResource("schema.json", strings.NewReader(schemaJSON)); err != nil {
		return nil, fmt.Errorf("invalid json schema: %w", err)
	}
	_, err := compiler.Compile("schema.json")
	if err != nil {
		return nil, fmt.Errorf("invalid json schema compilation: %w", err)
	}

	id := uuid.New().String()
	tenant := &domain.Tenant{
		ID:        id,
		Name:      name,
		Schema:    json.RawMessage(schemaJSON),
		CreatedAt: time.Now(),
	}

	if err := s.Repo.Create(tenant); err != nil {
		return nil, err
	}

	return tenant, nil
}

// GetTenant retrieves a tenant by ID.
func (s *TenantService) GetTenant(id string) (*domain.Tenant, error) {
	return s.Repo.Get(id)
}
