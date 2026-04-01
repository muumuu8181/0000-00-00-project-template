package main

import (
	"log/slog"
	"os"

	"187-profile-service-go/src/api"
	"187-profile-service-go/src/api/handlers"
	"187-profile-service-go/src/infrastructure"
	"187-profile-service-go/src/repository"
	"187-profile-service-go/src/service"
)

func main() {
	// Configuration
	port := os.Getenv("PORT")
	if port == "" {
		port = ":8080"
	}
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./profile.db"
	}
	uploadDir := os.Getenv("UPLOAD_DIR")
	if uploadDir == "" {
		uploadDir = "./uploads"
	}

	// Logging
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	slog.SetDefault(logger)

	// Database
	db, err := infrastructure.NewDBConnection(dbPath)
	if err != nil {
		slog.Error("Failed to connect to database", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	// Migrations
	// Assuming schema.sql is in src/migrations relative to execution path
	if err := infrastructure.RunMigrations(db, "src/migrations/schema.sql"); err != nil {
		slog.Error("Failed to run migrations", "error", err)
		os.Exit(1)
	}

	// Services
	tenantRepo := repository.NewTenantRepository(db)
	profileRepo := repository.NewProfileRepository(db)

	tenantService := service.NewTenantService(tenantRepo)
	fileService, err := service.NewFileService(uploadDir)
	if err != nil {
		slog.Error("Failed to initialize file service", "error", err)
		os.Exit(1)
	}
	profileService := service.NewProfileService(profileRepo, tenantRepo)

	// Handlers
	tenantHandler := handlers.NewTenantHandler(tenantService)
	profileHandler := handlers.NewProfileHandler(profileService, fileService)

	// Router
	router := api.NewRouter(tenantHandler, profileHandler)

	// Start Server
	slog.Info("Starting server", "port", port)
	if err := router.Run(port); err != nil {
		slog.Error("Failed to start server", "error", err)
		os.Exit(1)
	}
}
