package repository

import (
	"database/sql"
	"fmt"
	"187-profile-service-go/src/domain"

	"github.com/jmoiron/sqlx"
)

type TenantRepository struct {
	DB *sqlx.DB
}

func NewTenantRepository(db *sqlx.DB) *TenantRepository {
	return &TenantRepository{DB: db}
}

func (r *TenantRepository) Create(tenant *domain.Tenant) error {
	query := `INSERT INTO tenants (id, name, schema_json, created_at) VALUES (:id, :name, :schema_json, :created_at)`
	_, err := r.DB.NamedExec(query, tenant)
	if err != nil {
		return fmt.Errorf("failed to create tenant: %w", err)
	}
	return nil
}

func (r *TenantRepository) Get(id string) (*domain.Tenant, error) {
	var tenant domain.Tenant
	query := `SELECT * FROM tenants WHERE id = ?`
	err := r.DB.Get(&tenant, query, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("tenant not found: %w", err)
		}
		return nil, fmt.Errorf("failed to get tenant: %w", err)
	}
	return &tenant, nil
}
