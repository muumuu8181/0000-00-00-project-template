package cron

import (
	"fmt"
	"strconv"
	"strings"
)

func (e *Expression) describe() string {
	parts := []string{}
	parts = append(parts, fmt.Sprintf("Second: %s", describeBits(e.Second, 0, 59, nil)))
	parts = append(parts, fmt.Sprintf("Minute: %s", describeBits(e.Minute, 0, 59, nil)))
	parts = append(parts, fmt.Sprintf("Hour: %s", describeBits(e.Hour, 0, 23, nil)))
	parts = append(parts, fmt.Sprintf("Day of Month: %s", describeBits(e.Dom, 1, 31, nil)))
	parts = append(parts, fmt.Sprintf("Month: %s", describeBits(e.Month, 1, 12, monthNamesList)))
	parts = append(parts, fmt.Sprintf("Day of Week: %s", describeBits(e.Dow, 0, 6, dowNamesList)))
	return strings.Join(parts, " | ")
}

var monthNamesList = []string{
	"", "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
}

var dowNamesList = []string{
	"SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT",
}

func describeBits(bits uint64, min, max int, names []string) string {
	// Check if all bits are set
	all := true
	for i := min; i <= max; i++ {
		if (bits & (1 << uint(i))) == 0 {
			all = false
			break
		}
	}
	if all {
		return "*"
	}

	var values []int
	for i := min; i <= max; i++ {
		if (bits & (1 << uint(i))) != 0 {
			values = append(values, i)
		}
	}

	if len(values) == 0 {
		return "None"
	}

	// Check for step
	if len(values) > 2 {
		step := values[1] - values[0]
		isStep := true
		for i := 2; i < len(values); i++ {
			if values[i]-values[i-1] != step {
				isStep = false
				break
			}
		}
		if isStep {
			// Check if it covers the full range min-max roughly
			// strict step: */5 means 0,5,10...
			// range step: 10-20/2 means 10,12,14...
			v0 := valToString(values[0], names)
			vEnd := valToString(values[len(values)-1], names)
			return fmt.Sprintf("%s-%s/%d", v0, vEnd, step)
		}
	}

	// Range compression
	var parts []string
	start := values[0]
	prev := values[0]

	for i := 1; i < len(values); i++ {
		curr := values[i]
		if curr != prev+1 {
			parts = append(parts, formatRange(start, prev, names))
			start = curr
		}
		prev = curr
	}
	parts = append(parts, formatRange(start, prev, names))

	return strings.Join(parts, ",")
}

func formatRange(start, end int, names []string) string {
	s := valToString(start, names)
	if start == end {
		return s
	}
	e := valToString(end, names)
	return fmt.Sprintf("%s-%s", s, e)
}

func valToString(val int, names []string) string {
	if names != nil && val >= 0 && val < len(names) {
		if names[val] != "" {
			return names[val]
		}
	}
	return strconv.Itoa(val)
}
