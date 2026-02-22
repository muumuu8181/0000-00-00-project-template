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

// ProfileService handles profile creation, retrieval, and updates.
type ProfileService struct {
	Repo       *repository.ProfileRepository
	TenantRepo *repository.TenantRepository
}

// NewProfileService creates a new instance of ProfileService.
func NewProfileService(repo *repository.ProfileRepository, tenantRepo *repository.TenantRepository) *ProfileService {
	return &ProfileService{Repo: repo, TenantRepo: tenantRepo}
}

// CreateProfile creates a new user profile after validating the data against the tenant's schema.
func (s *ProfileService) CreateProfile(tenantID, userID, handle string, data map[string]interface{}, preferences map[string]interface{}, avatarURL string) (*domain.Profile, error) {
	// 1. Get Tenant for Schema
	tenant, err := s.TenantRepo.Get(tenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant: %w", err)
	}

	// 2. Validate Data against Schema
	if err := s.validateData(tenant.Schema, data); err != nil {
		return nil, err
	}

	// 3. Prepare JSON
	dataJSON, err := json.Marshal(data)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal profile data: %w", err)
	}
	prefJSON, err := json.Marshal(preferences)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal preferences: %w", err)
	}

	// 4. Create Profile
	id := uuid.New().String()
	profile := &domain.Profile{
		ID:          id,
		TenantID:    tenantID,
		UserID:      userID,
		Handle:      handle,
		Data:        json.RawMessage(dataJSON),
		Preferences: json.RawMessage(prefJSON),
		AvatarURL:   avatarURL,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := s.Repo.Create(profile); err != nil {
		return nil, err
	}

	return profile, nil
}

// UpdateProfile updates an existing profile. It validates new data against the schema if provided.
func (s *ProfileService) UpdateProfile(id string, data map[string]interface{}, preferences map[string]interface{}, avatarURL string) (*domain.Profile, error) {
	profile, err := s.Repo.Get(id)
	if err != nil {
		return nil, err
	}

	// Get Tenant for validation
	tenant, err := s.TenantRepo.Get(profile.TenantID)
	if err != nil {
		return nil, fmt.Errorf("invalid tenant: %w", err)
	}

	// Validate Data if provided
	if data != nil {
		if err := s.validateData(tenant.Schema, data); err != nil {
			return nil, err
		}
		dataJSON, err := json.Marshal(data)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal profile data: %w", err)
		}
		profile.Data = json.RawMessage(dataJSON)
	}

	if preferences != nil {
		prefJSON, err := json.Marshal(preferences)
		if err != nil {
			return nil, fmt.Errorf("failed to marshal preferences: %w", err)
		}
		profile.Preferences = json.RawMessage(prefJSON)
	}

	if avatarURL != "" {
		profile.AvatarURL = avatarURL
	}

	profile.UpdatedAt = time.Now()

	if err := s.Repo.Update(profile); err != nil {
		return nil, err
	}

	return profile, nil
}

// GetProfile retrieves a profile by ID.
func (s *ProfileService) GetProfile(id string) (*domain.Profile, error) {
	return s.Repo.Get(id)
}

func (s *ProfileService) validateData(schemaRaw json.RawMessage, data map[string]interface{}) error {
	compiler := jsonschema.NewCompiler()
	if err := compiler.AddResource("schema.json", strings.NewReader(string(schemaRaw))); err != nil {
		return fmt.Errorf("schema error: %w", err)
	}
	schema, err := compiler.Compile("schema.json")
	if err != nil {
		return fmt.Errorf("schema compilation error: %w", err)
	}

	if err := schema.Validate(data); err != nil {
		return fmt.Errorf("validation failed: %w", err)
	}
	return nil
}
