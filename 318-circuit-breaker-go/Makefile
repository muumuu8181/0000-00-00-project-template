.PHONY: test lint build clean

test:
	go test -v -race ./...

lint:
	# Install golangci-lint if not present, or use go vet as fallback
	if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run ./...; \
	else \
		echo "golangci-lint not found, using go vet"; \
		go vet ./...; \
	fi

build:
	go build ./...

clean:
	go clean
