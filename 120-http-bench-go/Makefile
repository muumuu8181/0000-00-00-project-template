.PHONY: build test lint clean run deps

BINARY_NAME=http-bench
GO_FILES=$(shell find . -name '*.go')

build: deps
	@mkdir -p bin
	go build -o bin/$(BINARY_NAME) src/main.go

test:
	go test -v ./...

lint:
	@if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run ./...; \
	else \
		echo "golangci-lint not installed. Run: curl -sSfL https://raw.githubusercontent.com/golangci/golangci-lint/master/install.sh | sh -s -- -b $(go env GOPATH)/bin v1.64.6"; \
		exit 1; \
	fi

clean:
	go clean
	rm -rf bin/

run:
	go run src/main.go

deps:
	go mod download
