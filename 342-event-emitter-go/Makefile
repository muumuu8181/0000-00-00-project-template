.PHONY: test lint build

test:
	go test -v -race ./...

lint:
	if command -v golangci-lint >/dev/null; then golangci-lint run; else go vet ./...; fi

build:
	go build ./...
