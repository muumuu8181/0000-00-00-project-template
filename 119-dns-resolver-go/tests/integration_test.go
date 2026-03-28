package tests

import (
	"context"
	"strings"
	"testing"
	"time"

	"github.com/example/119-dns-resolver-go/src/model"
	"github.com/example/119-dns-resolver-go/src/resolver"
	"github.com/example/119-dns-resolver-go/src/runner"
)

func TestIntegration(t *testing.T) {
	if testing.Short() {
		t.Skip("Skipping integration test in short mode")
	}

	// Use real resolver
	res := resolver.NewDefaultResolver()

	// Use runner
	r := runner.NewBatchResolver(res, 2, []model.RecordType{model.RecordTypeA})

	input := strings.NewReader("google.com\nexample.com")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	results := r.Run(ctx, input)

	count := 0
	for result := range results {
		count++
		// Just verify we got a result structure.
		// Records might be empty if network is weird, but usually google.com has A records.
		if len(result.Records[model.RecordTypeA]) == 0 {
			t.Logf("Warning: No A records found for %s (network issue?)", result.Domain)
		}
	}

	if count != 2 {
		t.Errorf("Expected 2 results, got %d", count)
	}
}
