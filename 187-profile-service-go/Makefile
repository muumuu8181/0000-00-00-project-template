.PHONY: build run test lint clean

# Variables
BINARY_NAME=profile-service
GO_FILES=$(shell find . -name '*.go')

build:
	go build -o $(BINARY_NAME) src/main.go

run: build
	./$(BINARY_NAME)

test:
	go test -v ./...

lint:
	golangci-lint run ./...

clean:
	rm -f $(BINARY_NAME)
	rm -rf uploads/*
	rm -f *.db
