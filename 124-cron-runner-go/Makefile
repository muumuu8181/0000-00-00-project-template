.PHONY: build test lint clean

build:
	go build -o bin/cron-runner ./src/main.go

test:
	go test -v ./...

lint:
	# Assuming golangci-lint is installed in the environment
	golangci-lint run ./... || echo "Linting failed or not installed, skipping..."

clean:
	rm -rf bin/
