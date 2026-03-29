.PHONY: all build test clean lint

all: build

build:
	go build -o log-shipper src/main.go

test:
	go test -v ./...

lint:
	golangci-lint run

clean:
	rm -f log-shipper
	rm -rf dist
