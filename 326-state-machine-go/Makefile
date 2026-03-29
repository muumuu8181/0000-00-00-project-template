.PHONY: all test lint clean build

all: test lint build

test:
	go test -v -race ./tests/... ./src/...

lint:
	golangci-lint run ./...

build:
	go build ./src/...

clean:
	go clean
