.PHONY: build test lint clean run

BINARY_NAME=dns-resolver
PKG=./...
LINT_PKG=./...

build:
	go build -o $(BINARY_NAME) src/main.go

test:
	go test -v -race $(PKG)

lint:
	golangci-lint run $(LINT_PKG)

clean:
	go clean
	rm -f $(BINARY_NAME)
	rm -f coverage.txt

run: build
	./$(BINARY_NAME)

deps:
	go mod download
	go mod tidy
