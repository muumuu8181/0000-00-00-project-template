.PHONY: all test lint clean build

all: lint build test

test:
	go test -v -race ./...

lint:
	golangci-lint run ./...

build:
	go build -v ./...

clean:
	go clean
	rm -f 370-log-parser-go
