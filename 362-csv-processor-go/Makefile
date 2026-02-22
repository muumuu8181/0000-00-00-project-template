.PHONY: all test lint clean help

all: test lint

test:
	go test -v ./...

lint:
	go vet ./...
	if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run ./...; \
	else \
		echo "golangci-lint not installed, skipping strict linting (go vet ran)"; \
	fi

clean:
	go clean
	rm -f coverage.out

help:
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@echo "  test    Run tests"
	@echo "  lint    Run linters (go vet, golangci-lint if installed)"
	@echo "  clean   Clean build artifacts"
	@echo "  help    Show this help message"
