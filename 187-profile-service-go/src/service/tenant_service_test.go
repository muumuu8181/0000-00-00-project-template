package service

import (
	"testing"
	"187-profile-service-go/src/infrastructure"
	"187-profile-service-go/src/repository"
	"github.com/jmoiron/sqlx"
)

func setupTestDB(t *testing.T) *sqlx.DB {
	db, err := infrastructure.NewDBConnection(":memory:")
	if err != nil {
		t.Fatalf("failed to connect to db: %v", err)
	}
	// Correct path relative to where test is run (src/service)
	err = infrastructure.RunMigrations(db, "../migrations/schema.sql")
	if err != nil {
		t.Fatalf("failed to run migrations: %v", err)
	}
	return db
}

func TestTenantService_CreateTenant(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()
	repo := repository.NewTenantRepository(db)
	svc := NewTenantService(repo)

	schema := `{"type": "object", "properties": {"name": {"type": "string"}}}`
	tenant, err := svc.CreateTenant("Test Tenant", schema)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if tenant.Name != "Test Tenant" {
		t.Errorf("expected name 'Test Tenant', got %s", tenant.Name)
	}
	if tenant.ID == "" {
		t.Error("expected ID to be generated")
	}
}

func TestTenantService_CreateTenant_InvalidSchema(t *testing.T) {
	db := setupTestDB(t)
	defer db.Close()
	repo := repository.NewTenantRepository(db)
	svc := NewTenantService(repo)

	// Invalid JSON
	_, err := svc.CreateTenant("Test Tenant", `{invalid`)
	if err == nil {
		t.Fatal("expected error for invalid schema")
	}
}
