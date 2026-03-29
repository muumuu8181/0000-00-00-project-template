package shipper

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"log-shipper/src/config"
	"log-shipper/src/domain"
)

type HttpShipper struct {
	Client *http.Client
	URL    string
}

func NewHttpShipper(cfg *config.Config) *HttpShipper {
	return &HttpShipper{
		Client: &http.Client{
			Timeout: 10 * time.Second,
		},
		URL: cfg.TargetURL,
	}
}

func (s *HttpShipper) Ship(ctx context.Context, batch []*domain.LogEntry) error {
	if len(batch) == 0 {
		return nil
	}

	data, err := json.Marshal(batch)
	if err != nil {
		return fmt.Errorf("marshal error: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, "POST", s.URL, bytes.NewBuffer(data))
	if err != nil {
		return fmt.Errorf("request creation error: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.Client.Do(req)
	if err != nil {
		return fmt.Errorf("http error: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 300 {
		return fmt.Errorf("http shipping failed with status: %d", resp.StatusCode)
	}

	return nil
}
