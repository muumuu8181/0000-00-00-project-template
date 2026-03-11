# Makefile

# Variables
BINARY_NAME=yaml-merger
GO=go
GO_FLAGS=-v

.PHONY: all build clean test lint run deps

all: build

build:
	$(GO) build $(GO_FLAGS) -o $(BINARY_NAME) src/main.go

clean:
	$(GO) clean
	rm -f $(BINARY_NAME)

test:
	$(GO) test -v ./tests/...

lint:
	golangci-lint run ./...

run: build
	./$(BINARY_NAME)

deps:
	$(GO) mod tidy
