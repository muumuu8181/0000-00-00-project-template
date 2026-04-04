.PHONY: build run test lint clean

BINARY_NAME=file-server

build:
	go build -o $(BINARY_NAME) main.go

run:
	go run main.go serve

test:
	go test -v ./...

lint:
	golangci-lint run

clean:
	go clean
	rm -f $(BINARY_NAME)
