package processor

import (
	"log-shipper/src/config"
	"log-shipper/src/domain"
	"regexp"
	"strings"
	"time"
)

type Processor struct {
	Config      *config.Config
	FilterRegex *regexp.Regexp
}

func NewProcessor(cfg *config.Config) (*Processor, error) {
	var regex *regexp.Regexp
	var err error
	if cfg.FilterRegex != "" {
		regex, err = regexp.Compile(cfg.FilterRegex)
		if err != nil {
			return nil, err
		}
	}
	return &Processor{
		Config:      cfg,
		FilterRegex: regex,
	}, nil
}

func (p *Processor) Process(line string) *domain.LogEntry {
	// 1. Regex Filter
	if p.FilterRegex != nil {
		if !p.FilterRegex.MatchString(line) {
			return nil
		}
	}

	// 2. Parse Level
	level := p.detectLevel(line)

    // 3. Level Filter
    if !p.isLevelEnabled(level) {
        return nil
    }

	return &domain.LogEntry{
		Timestamp: time.Now(), // Ideally parse from log, but for now current time
		Level:     level,
		Message:   strings.TrimSpace(line),
		Raw:       line,
	}
}

func (p *Processor) detectLevel(line string) domain.LogLevel {
	upper := strings.ToUpper(line)
	if strings.Contains(upper, "ERROR") {
		return domain.LevelError
	}
	if strings.Contains(upper, "WARN") {
		return domain.LevelWarn
	}
	if strings.Contains(upper, "INFO") {
		return domain.LevelInfo
	}
	if strings.Contains(upper, "DEBUG") {
		return domain.LevelDebug
	}
	return domain.LevelUnknown
}

func (p *Processor) isLevelEnabled(level domain.LogLevel) bool {
    // Configured level
    cfgLevel := domain.LogLevel(strings.ToUpper(p.Config.LogLevel))

    // Simple hierarchy check
    levels := map[domain.LogLevel]int{
        domain.LevelDebug: 1,
        domain.LevelInfo:  2,
        domain.LevelWarn:  3,
        domain.LevelError:  4,
        domain.LevelUnknown: 0,
    }

    lvlScore, ok := levels[level]
    if !ok {
        lvlScore = 0
    }

    cfgScore, ok := levels[cfgLevel]
    if !ok {
        cfgScore = 2 // Default to INFO
    }

    // If level is unknown, and we are not in DEBUG/UNKNOWN mode, maybe drop?
    // If config is UNKNOWN (0), pass everything.
    return lvlScore >= cfgScore
}
