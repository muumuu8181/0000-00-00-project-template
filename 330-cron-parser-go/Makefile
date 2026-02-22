.PHONY: all build test lint clean help

BINARY_NAME=cron-parser

all: build

build:
	go build -v ./...

test:
	go test -v ./...

lint:
	golangci-lint run

clean:
	go clean
	rm -f $(BINARY_NAME)

help:
	@echo "make build - Build the project"
	@echo "make test  - Run tests"
	@echo "make lint  - Run linter"
	@echo "make clean - Clean build artifacts"
