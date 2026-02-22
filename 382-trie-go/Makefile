.PHONY: test lint clean

test:
	go test -v ./...

lint:
	golangci-lint run ./...

clean:
	rm -rf bin/
