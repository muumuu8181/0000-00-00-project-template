.PHONY: test lint clean

test:
	go test -v ./...

lint:
	golangci-lint run || go vet ./...

clean:
	go clean
	rm -rf bin/
