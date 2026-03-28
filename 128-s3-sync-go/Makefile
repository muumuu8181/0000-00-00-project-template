.PHONY: all build test lint clean check

all: check build

build:
	mkdir -p bin
	go build -o bin/s3-sync ./src

test:
	go test -v ./...

lint:
	golangci-lint run ./... || echo "Please install golangci-lint: https://golangci-lint.run/usage/install/"
	go vet ./...

clean:
	rm -rf bin/
	rm -f coverage.out

check: lint test
