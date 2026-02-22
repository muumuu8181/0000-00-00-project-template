package service

import (
	"encoding/json"
	"testing"
	"187-profile-service-go/src/repository"
)

func TestProfileService_CreateProfile(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()
	tenantRepo := repository.NewTenantRepository(db)
	profileRepo := repository.NewProfileRepository(db)

	tenantService := NewTenantService(tenantRepo)
	profileService := NewProfileService(profileRepo, tenantRepo)

	// 1. Create Tenant
	schema := `{"type": "object", "properties": {"age": {"type": "integer"}}, "required": ["age"]}`
	tenant, err := tenantService.CreateTenant("Test Tenant", schema)
	if err != nil {
		t.Fatalf("failed to create tenant: %v", err)
	}

	// 2. Create Profile (Valid)
	data := map[string]interface{}{"age": 30}
	prefs := map[string]interface{}{"theme": "dark"}
	profile, err := profileService.CreateProfile(tenant.ID, "user1", "handle1", data, prefs, "avatar.jpg")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if profile.Handle != "handle1" {
		t.Errorf("expected handle 'handle1', got %s", profile.Handle)
	}
}

func TestProfileService_CreateProfile_InvalidSchema(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()
	tenantRepo := repository.NewTenantRepository(db)
	profileRepo := repository.NewProfileRepository(db)

	tenantService := NewTenantService(tenantRepo)
	profileService := NewProfileService(profileRepo, tenantRepo)

	schema := `{"type": "object", "properties": {"age": {"type": "integer"}}, "required": ["age"]}`
	tenant, _ := tenantService.CreateTenant("Test Tenant", schema)

	// Invalid Data (string instead of int)
	invalidData := map[string]interface{}{"age": "thirty"}
	prefs := map[string]interface{}{"theme": "dark"}
	_, err := profileService.CreateProfile(tenant.ID, "user2", "handle2", invalidData, prefs, "")
	if err == nil {
		t.Fatal("expected error for invalid data type")
	}
}

func TestProfileService_UpdateProfile(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()
	tenantRepo := repository.NewTenantRepository(db)
	profileRepo := repository.NewProfileRepository(db)

	tenantService := NewTenantService(tenantRepo)
	profileService := NewProfileService(profileRepo, tenantRepo)

	// Setup
	schema := `{"type": "object", "properties": {"bio": {"type": "string"}}}`
	tenant, _ := tenantService.CreateTenant("Test Tenant", schema)
	data := map[string]interface{}{"bio": "Hello"}
	profile, _ := profileService.CreateProfile(tenant.ID, "user1", "handle1", data, map[string]interface{}{}, "")

	// Update
	newData := map[string]interface{}{"bio": "Updated"}
	updatedProfile, err := profileService.UpdateProfile(profile.ID, newData, nil, "new_avatar.jpg")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	var resData map[string]interface{}
	if err := json.Unmarshal(updatedProfile.Data, &resData); err != nil {
		t.Fatalf("failed to unmarshal updated data: %v", err)
	}
	if resData["bio"] != "Updated" {
		t.Errorf("expected bio 'Updated', got %v", resData["bio"])
	}
	if updatedProfile.AvatarURL != "new_avatar.jpg" {
		t.Errorf("expected avatar 'new_avatar.jpg', got %s", updatedProfile.AvatarURL)
	}
}
