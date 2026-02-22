package shipper

import (
	"context"
	"encoding/json"
	"fmt"
	"os"

	"log-shipper/src/config"
	"log-shipper/src/domain"
)

type FileShipper struct {
	Path string
}

func NewFileShipper(cfg *config.Config) *FileShipper {
	return &FileShipper{Path: cfg.OutputFile}
}

func (s *FileShipper) Ship(ctx context.Context, batch []*domain.LogEntry) error {
	f, err := os.OpenFile(s.Path, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0644)
	if err != nil {
		return fmt.Errorf("failed to open output file: %w", err)
	}
	defer f.Close()

	for _, entry := range batch {
		data, err := json.Marshal(entry)
		if err != nil {
			continue
		}
		if _, err := f.Write(data); err != nil {
			return err
		}
		if _, err := f.WriteString("\n"); err != nil {
			return err
		}
	}
	return nil
}
