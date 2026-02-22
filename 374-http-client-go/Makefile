.PHONY: test lint clean build

test:
	go test -v ./...

lint:
	# Check if golangci-lint is installed, otherwise fallback to go vet
	if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run ./...; \
	else \
		echo "golangci-lint not found, using go vet"; \
		go vet ./...; \
	fi

clean:
	go clean

build:
	go build ./...
