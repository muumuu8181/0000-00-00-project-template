.PHONY: all build test lint clean help

BINARY_NAME=126-git-stats-go
BUILD_DIR=bin

all: lint test build

build:
	@echo "Building..."
	mkdir -p $(BUILD_DIR)
	go build -o $(BUILD_DIR)/$(BINARY_NAME) src/main.go

test:
	@echo "Running tests..."
	go test -v ./...

lint:
	@echo "Linting..."
	# We try to use golangci-lint if available, otherwise fallback to go vet for basic checks
	@if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run; \
	else \
		echo "golangci-lint not found, running go vet..."; \
		go vet ./...; \
	fi

clean:
	@echo "Cleaning..."
	rm -rf $(BUILD_DIR)
	go clean

help:
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  all       Run lint, test, and build"
	@echo "  build     Build the binary"
	@echo "  test      Run unit and integration tests"
	@echo "  lint      Run linters (golangci-lint or go vet)"
	@echo "  clean     Remove build artifacts"
