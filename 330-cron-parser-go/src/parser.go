package cron

import (
	"fmt"
	"strconv"
	"strings"
)

// Parse parses a cron expression string.
// Supports standard 5-field (minute, hour, dom, month, dow)
// and 6-field (second, minute, hour, dom, month, dow).
func Parse(expr string) (*Expression, error) {
	fields := strings.Fields(expr)
	if len(fields) != 5 && len(fields) != 6 {
		return nil, ErrInvalidExpression
	}

	e := &Expression{}
	var err error

	idx := 0
	if len(fields) == 6 {
		e.Second, err = parseField(fields[idx], 0, 59, nil)
		if err != nil {
			return nil, fmt.Errorf("second: %w", err)
		}
		idx++
	} else {
		// Default to second 0
		e.Second = 1 << 0
	}

	e.Minute, err = parseField(fields[idx], 0, 59, nil)
	if err != nil {
		return nil, fmt.Errorf("minute: %w", err)
	}
	idx++

	e.Hour, err = parseField(fields[idx], 0, 23, nil)
	if err != nil {
		return nil, fmt.Errorf("hour: %w", err)
	}
	idx++

	if fields[idx] == "*" {
		e.DomStar = true
	}
	e.Dom, err = parseField(fields[idx], 1, 31, nil)
	if err != nil {
		return nil, fmt.Errorf("dom: %w", err)
	}
	idx++

	e.Month, err = parseField(fields[idx], 1, 12, monthNames)
	if err != nil {
		return nil, fmt.Errorf("month: %w", err)
	}
	idx++

	if fields[idx] == "*" {
		e.DowStar = true
	}
	e.Dow, err = parseField(fields[idx], 0, 6, dowNames)
	if err != nil {
		return nil, fmt.Errorf("dow: %w", err)
	}

	return e, nil
}

var monthNames = map[string]int{
	"JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
	"JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12,
}

var dowNames = map[string]int{
	"SUN": 0, "MON": 1, "TUE": 2, "WED": 3, "THU": 4, "FRI": 5, "SAT": 6,
}

func parseField(field string, min, max int, names map[string]int) (uint64, error) {
	var bits uint64
	parts := strings.Split(field, ",")
	for _, part := range parts {
		if part == "*" {
			for i := min; i <= max; i++ {
				bits |= 1 << uint(i)
			}
			continue
		}

		step := 1
		rangePart := part
		if i := strings.Index(part, "/"); i >= 0 {
			stepStr := part[i+1:]
			rangePart = part[:i]
			var err error
			step, err = strconv.Atoi(stepStr)
			if err != nil || step <= 0 {
				return 0, ErrInvalidField
			}
		}

		start, end := 0, 0
		if rangePart == "*" {
			start, end = min, max
		} else if i := strings.Index(rangePart, "-"); i >= 0 {
			startStr := rangePart[:i]
			endStr := rangePart[i+1:]
			var err1, err2 error
			start, err1 = parseValue(startStr, names)
			end, err2 = parseValue(endStr, names)
			if err1 != nil || err2 != nil {
				return 0, ErrInvalidField
			}
		} else {
			var err error
			start, err = parseValue(rangePart, names)
			if err != nil {
				return 0, ErrInvalidField
			}
			end = start
		}

		if start < min || end > max || start > end {
			return 0, ErrInvalidField
		}

		for i := start; i <= end; i += step {
			bits |= 1 << uint(i)
		}
	}
	return bits, nil
}

func parseValue(val string, names map[string]int) (int, error) {
	if names != nil {
		if v, ok := names[strings.ToUpper(val)]; ok {
			return v, nil
		}
	}
	return strconv.Atoi(val)
}
