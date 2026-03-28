package resolver

import (
	"context"
	"testing"
	"time"

	"github.com/example/119-dns-resolver-go/src/model"
)

func TestDefaultResolver_Resolve(t *testing.T) {
	if testing.Short() {
		t.Skip("Skipping integration test in short mode")
	}

	r := NewDefaultResolver()
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Test A record for a known stable domain
	t.Run("Resolve A record", func(t *testing.T) {
		res, err := r.Resolve(ctx, "google.com", []model.RecordType{model.RecordTypeA})
		if err != nil {
			t.Fatalf("Resolve failed: %v", err)
		}
		if len(res.Records[model.RecordTypeA]) == 0 {
			// This might fail if network is down or filtered, but for now we assume connectivity
			t.Errorf("Expected A records for google.com, got none. Errors: %v", res.Errors)
		}
	})

	// Test MX record
	t.Run("Resolve MX record", func(t *testing.T) {
		res, err := r.Resolve(ctx, "google.com", []model.RecordType{model.RecordTypeMX})
		if err != nil {
			t.Fatalf("Resolve failed: %v", err)
		}
		if len(res.Records[model.RecordTypeMX]) == 0 {
			t.Errorf("Expected MX records for google.com, got none. Errors: %v", res.Errors)
		}
	})
}
