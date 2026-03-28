.PHONY: all build test lint clean

BINARY_NAME=process-watcher

all: build

build:
	go build -o $(BINARY_NAME) src/main.go

test:
	go test -v ./...

lint:
	go vet ./...
	@if command -v golangci-lint >/dev/null 2>&1; then \
		echo "Running golangci-lint..."; \
		golangci-lint run; \
	else \
		echo "golangci-lint not found, skipping specific linting (ran go vet)"; \
	fi

clean:
	go clean
	rm -f $(BINARY_NAME)
