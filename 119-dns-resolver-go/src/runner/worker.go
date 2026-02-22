package runner

import (
	"bufio"
	"context"
	"io"
	"strings"
	"sync"

	"github.com/example/119-dns-resolver-go/src/model"
	"github.com/example/119-dns-resolver-go/src/resolver"
)

// BatchResolver handles concurrent DNS resolution.
type BatchResolver struct {
	resolver    resolver.Resolver
	concurrency int
	types       []model.RecordType
}

// NewBatchResolver creates a new BatchResolver.
func NewBatchResolver(r resolver.Resolver, concurrency int, types []model.RecordType) *BatchResolver {
	if concurrency <= 0 {
		concurrency = 1
	}
	return &BatchResolver{
		resolver:    r,
		concurrency: concurrency,
		types:       types,
	}
}

// Run starts the batch resolution process.
// It reads domains from the input reader and returns a channel of results.
func (b *BatchResolver) Run(ctx context.Context, input io.Reader) <-chan *model.DNSResult {
	results := make(chan *model.DNSResult)
	jobs := make(chan string, b.concurrency*2) // buffer jobs slightly

	// Start workers
	var wg sync.WaitGroup
	for i := 0; i < b.concurrency; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				select {
				case <-ctx.Done():
					return
				case domain, ok := <-jobs:
					if !ok {
						return
					}
					// Resolve the domain
					// We ignore the error here because the result object contains per-record errors
					// and we want to output whatever we got.
					result, _ := b.resolver.Resolve(ctx, domain, b.types)
					if result != nil {
						select {
						case <-ctx.Done():
							return
						case results <- result:
						}
					}
				}
			}
		}()
	}

	// Start producer
	go func() {
		defer close(results) // Close results when all processing is done

		// Use a separate goroutine to feed jobs so we can wait on wg
		go func() {
			defer close(jobs)
			scanner := bufio.NewScanner(input)
			for scanner.Scan() {
				domain := strings.TrimSpace(scanner.Text())
				// Simple validation: ignore empty lines or comments
				if domain == "" || strings.HasPrefix(domain, "#") {
					continue
				}

				select {
				case <-ctx.Done():
					return
				case jobs <- domain:
				}
			}
		}()

		// Wait for all workers to finish
		wg.Wait()
	}()

	return results
}
