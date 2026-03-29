//go:build !windows

package shipper

import (
	"context"
	"fmt"
	"log/syslog"

	"log-shipper/src/config"
	"log-shipper/src/domain"
)

type SyslogShipper struct {
	Addr string
}

func NewSyslogShipper(cfg *config.Config) *SyslogShipper {
	return &SyslogShipper{Addr: cfg.SyslogAddr}
}

func (s *SyslogShipper) Ship(ctx context.Context, batch []*domain.LogEntry) error {
    network := ""
    addr := ""
    if s.Addr != "" {
        network = "udp"
        addr = s.Addr
    }

	writer, err := syslog.Dial(network, addr, syslog.LOG_INFO|syslog.LOG_DAEMON, "log-shipper")
	if err != nil {
		return err
	}
	defer writer.Close()

	for _, entry := range batch {
		msg := fmt.Sprintf("[%s] %s", entry.Level, entry.Message)
		switch entry.Level {
		case domain.LevelError:
			writer.Err(msg)
		case domain.LevelWarn:
			writer.Warning(msg)
		case domain.LevelInfo:
			writer.Info(msg)
		case domain.LevelDebug:
			writer.Debug(msg)
		default:
			writer.Info(msg)
		}
	}
	return nil
}
