.PHONY: all build run test lint clean tidy

all: build

build:
	mkdir -p bin
	go build -o bin/markdown-server ./src/main.go

run:
	go run ./src/main.go serve

test:
	go test -v ./...

lint:
	golangci-lint run ./...

clean:
	rm -rf bin

tidy:
	go mod tidy
