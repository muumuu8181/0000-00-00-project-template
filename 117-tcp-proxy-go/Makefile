.PHONY: all build test lint clean

all: build

build:
	mkdir -p bin
	go build -o bin/tcp-proxy src/main.go

test:
	go test -v ./tests/...

lint:
	# Check if golangci-lint is installed, otherwise warn
	@if command -v golangci-lint >/dev/null; then \
		golangci-lint run; \
	else \
		echo "golangci-lint not found, skipping linting locally"; \
	fi

clean:
	rm -rf bin/
