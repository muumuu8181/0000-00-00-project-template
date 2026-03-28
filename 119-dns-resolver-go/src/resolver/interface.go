package resolver

import (
	"context"

	"github.com/example/119-dns-resolver-go/src/model"
)

// Resolver defines the interface for DNS resolution.
type Resolver interface {
	// Resolve performs DNS resolution for the given domain and record types.
	Resolve(ctx context.Context, domain string, types []model.RecordType) (*model.DNSResult, error)
}
