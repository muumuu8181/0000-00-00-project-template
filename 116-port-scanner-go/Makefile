.PHONY: all build test lint clean help

BINARY_NAME=portscanner

all: build

## Build the application
build:
	@echo "Building..."
	go build -o bin/$(BINARY_NAME) src/main.go

## Run tests
test:
	@echo "Running tests..."
	go test -v ./...

## Run linter
lint:
	@echo "Linting..."
	golangci-lint run ./...

## Clean build artifacts
clean:
	@echo "Cleaning..."
	rm -rf bin/

## Display help
help:
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'
