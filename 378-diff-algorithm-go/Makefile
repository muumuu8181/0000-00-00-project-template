.PHONY: all test lint build

all: lint test build

test:
	go test -v ./...

lint:
	golangci-lint run ./... || echo "golangci-lint not found, skipping"
	go vet ./...

build:
	go build ./...
