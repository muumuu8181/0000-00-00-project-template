//go:build windows

package shipper

import (
	"context"
	"fmt"

	"log-shipper/src/config"
	"log-shipper/src/domain"
)

type SyslogShipper struct {
}

func NewSyslogShipper(cfg *config.Config) *SyslogShipper {
	return &SyslogShipper{}
}

func (s *SyslogShipper) Ship(ctx context.Context, batch []*domain.LogEntry) error {
	return fmt.Errorf("syslog is not supported on Windows")
}
