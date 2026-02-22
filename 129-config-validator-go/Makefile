BINARY_NAME=config-validator

.PHONY: all build test lint clean help

all: build

build: ## Build the binary
	go build -o $(BINARY_NAME) ./src/main.go

test: ## Run tests
	go test -v ./...

lint: ## Run linter
	golangci-lint run

clean: ## Remove binary
	rm -f $(BINARY_NAME)
	go clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'
