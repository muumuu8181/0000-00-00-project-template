package infrastructure

import (
	"fmt"
	"log/slog"
	"os"

	"github.com/jmoiron/sqlx"
	_ "github.com/mattn/go-sqlite3" // SQLite driver
)

// NewDBConnection initializes the database connection.
func NewDBConnection(dbPath string) (*sqlx.DB, error) {
	slog.Info("Connecting to database", "path", dbPath)
	db, err := sqlx.Connect("sqlite3", dbPath)
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Enable foreign keys
	_, err = db.Exec("PRAGMA foreign_keys = ON;")
	if err != nil {
		return nil, fmt.Errorf("failed to enable foreign keys: %w", err)
	}

	slog.Info("Database connection established")
	return db, nil
}

// RunMigrations executes the schema migration.
func RunMigrations(db *sqlx.DB, schemaPath string) error {
	schema, err := os.ReadFile(schemaPath)
	if err != nil {
		return fmt.Errorf("failed to read schema file: %w", err)
	}

	_, err = db.Exec(string(schema))
	if err != nil {
		return fmt.Errorf("failed to execute migrations: %w", err)
	}

	slog.Info("Migrations executed successfully")
	return nil
}
