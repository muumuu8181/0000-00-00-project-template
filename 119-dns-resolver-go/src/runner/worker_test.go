package runner

import (
	"context"
	"strings"
	"testing"
	"time"

	"github.com/example/119-dns-resolver-go/src/model"
)

// MockResolver implementation for testing
type MockResolver struct {
	ResolveFunc func(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error)
}

func (m *MockResolver) Resolve(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error) {
	if m.ResolveFunc != nil {
		return m.ResolveFunc(ctx, domain, types)
	}
	return model.NewDNSResult(domain), nil
}

func TestBatchResolver_Run(t *testing.T) {
	// Setup mock
	mock := &MockResolver{
		ResolveFunc: func(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error) {
			// Simulate some work
			time.Sleep(10 * time.Millisecond)
			res := model.NewDNSResult(domain)
			res.Records[model.RecordTypeA] = []string{"127.0.0.1"}
			return res, nil
		},
	}

	// Test cases
	tests := []struct {
		name        string
		input       string
		concurrency int
		expected    int
	}{
		{"Single domain", "example.com", 1, 1},
		{"Multiple domains", "example.com\ntest.com\nfoo.bar", 2, 3},
		{"Empty input", "", 1, 0},
		{"Whitespace only", "\n  \n", 1, 0},
		{"Comments", "# comment\nexample.com", 1, 1},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := NewBatchResolver(mock, tt.concurrency, []model.RecordType{model.RecordTypeA})
			input := strings.NewReader(tt.input)

			results := r.Run(context.Background(), input)

			count := 0
			for res := range results {
				count++
				if len(res.Records[model.RecordTypeA]) == 0 {
					t.Errorf("Expected A record for %s", res.Domain)
				}
			}

			if count != tt.expected {
				t.Errorf("Expected %d results, got %d", tt.expected, count)
			}
		})
	}
}

func TestBatchResolver_ContextCancel(t *testing.T) {
	mock := &MockResolver{
		ResolveFunc: func(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error) {
			// Select on context to simulate long running task that respects cancellation
			select {
			case <-ctx.Done():
				return nil, ctx.Err()
			case <-time.After(100 * time.Millisecond):
				return model.NewDNSResult(domain), nil
			}
		},
	}

	r := NewBatchResolver(mock, 1, []model.RecordType{model.RecordTypeA})
	input := strings.NewReader("example.com\nexample.org")

	ctx, cancel := context.WithCancel(context.Background())

	// Start run
	results := r.Run(ctx, input)

	// Cancel immediately
	cancel()

	// Consume
	count := 0
	for range results {
		count++
	}

	// We might get 0 or 1 depending on scheduling, but should return quickly
	// This test mainly ensures it doesn't hang.
}
