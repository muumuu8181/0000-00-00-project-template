.PHONY: test lint fmt clean

test:
	go test -v -race ./...

lint:
	# Check if golangci-lint is installed, otherwise run via go run
	if command -v golangci-lint >/dev/null 2>&1; then \
		golangci-lint run; \
	else \
		go run github.com/golangci/golangci-lint/cmd/golangci-lint@latest run; \
	fi

fmt:
	go fmt ./...

clean:
	go clean
