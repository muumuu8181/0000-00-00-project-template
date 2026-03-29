package shipper

import (
	"context"
	"log-shipper/src/domain"
)

type Shipper interface {
	Ship(ctx context.Context, batch []*domain.LogEntry) error
}
