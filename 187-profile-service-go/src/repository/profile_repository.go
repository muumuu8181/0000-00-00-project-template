package repository

import (
	"database/sql"
	"fmt"
	"187-profile-service-go/src/domain"

	"github.com/jmoiron/sqlx"
)

type ProfileRepository struct {
	DB *sqlx.DB
}

func NewProfileRepository(db *sqlx.DB) *ProfileRepository {
	return &ProfileRepository{DB: db}
}

func (r *ProfileRepository) Create(profile *domain.Profile) error {
	query := `INSERT INTO profiles (id, tenant_id, user_id, handle, data_json, preferences_json, avatar_url, created_at, updated_at)
			  VALUES (:id, :tenant_id, :user_id, :handle, :data_json, :preferences_json, :avatar_url, :created_at, :updated_at)`
	_, err := r.DB.NamedExec(query, profile)
	if err != nil {
		return fmt.Errorf("failed to create profile: %w", err)
	}
	return nil
}

func (r *ProfileRepository) Update(profile *domain.Profile) error {
	query := `UPDATE profiles SET
			  data_json=:data_json, preferences_json=:preferences_json, avatar_url=:avatar_url, updated_at=:updated_at
			  WHERE id=:id`
	_, err := r.DB.NamedExec(query, profile)
	if err != nil {
		return fmt.Errorf("failed to update profile: %w", err)
	}
	return nil
}

func (r *ProfileRepository) Get(id string) (*domain.Profile, error) {
	var profile domain.Profile
	query := `SELECT * FROM profiles WHERE id = ?`
	err := r.DB.Get(&profile, query, id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("profile not found: %w", err)
		}
		return nil, fmt.Errorf("failed to get profile: %w", err)
	}
	return &profile, nil
}

func (r *ProfileRepository) GetByHandle(tenantID, handle string) (*domain.Profile, error) {
	var profile domain.Profile
	query := `SELECT * FROM profiles WHERE tenant_id = ? AND handle = ?`
	err := r.DB.Get(&profile, query, tenantID, handle)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, fmt.Errorf("profile not found: %w", err)
		}
		return nil, fmt.Errorf("failed to get profile by handle: %w", err)
	}
	return &profile, nil
}
