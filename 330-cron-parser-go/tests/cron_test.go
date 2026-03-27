package cron_test

import (
	"testing"
	"time"

	"github.com/jules/330-cron-parser-go/src"
)

func TestParse(t *testing.T) {
	tests := []struct {
		expr    string
		wantErr bool
		name    string
	}{
		{"* * * * *", false, "Standard 5 fields"},
		{"* * * * * *", false, "Standard 6 fields"},
		{"*/15 * * * *", false, "Step minute"},
		{"0 0 1 1 *", false, "Yearly"},
		{"0 0 * * MON", false, "Weekly"},
		{"invalid", true, "Invalid string"},
		{"60 * * * *", true, "Invalid minute"},
		{"* 24 * * *", true, "Invalid hour"},
		{"* * 32 * *", true, "Invalid dom"},
		{"* * * 13 *", true, "Invalid month"},
		{"* * * * 7", true, "Invalid dow (7)"}, // strict 0-6
		{"* * * * -1", true, "Negative value"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			_, err := cron.Parse(tt.expr)
			if (err != nil) != tt.wantErr {
				t.Errorf("Parse(%q) error = %v, wantErr %v", tt.expr, err, tt.wantErr)
			}
		})
	}
}

func TestNext(t *testing.T) {
	start := time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC) // Monday

	tests := []struct {
		expr string
		want time.Time
		name string
	}{
		{
			"* * * * *",
			start.Add(time.Minute),
			"Every minute (5 fields)",
		},
		{
			"* * * * * *",
			start.Add(time.Second),
			"Every second (6 fields)",
		},
		{
			"30 * * * *",
			start.Add(30 * time.Minute),
			"Minute 30 (5 fields)",
		},
		{
			"0 0 1 1 *",
			time.Date(2025, 1, 1, 0, 0, 0, 0, time.UTC),
			"Next year",
		},
		{
			"0 0 * * MON",
			time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC), // Next Monday (Start is Mon, next is +7 days)
			"Next Monday",
		},
		{
			"0 0 * * 1",
			time.Date(2024, 1, 8, 0, 0, 0, 0, time.UTC), // Next Monday (numeric)
			"Next Monday numeric",
		},
		{
			"0 12 * * *",
			time.Date(2024, 1, 1, 12, 0, 0, 0, time.UTC), // Today 12:00
			"Today noon",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			e, err := cron.Parse(tt.expr)
			if err != nil {
				t.Fatalf("Parse failed: %v", err)
			}
			got := e.Next(start)
			if !got.Equal(tt.want) {
				t.Errorf("Next() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestPrev(t *testing.T) {
	defaultStart := time.Date(2024, 1, 1, 12, 0, 0, 0, time.UTC)

	tests := []struct {
		expr  string
		start time.Time
		want  time.Time
		name  string
	}{
		{
			"* * * * *",
			defaultStart,
			defaultStart.Add(-time.Minute),
			"Prev minute (5 fields)",
		},
		{
			"0 0 1 1 *",
			defaultStart,
			time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
			"Prev occurrence (same day)",
		},
		{
			"0 0 1 1 *",
			time.Date(2024, 1, 1, 0, 0, 0, 0, time.UTC),
			time.Date(2023, 1, 1, 0, 0, 0, 0, time.UTC),
			"Prev year (from start of year)",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			e, err := cron.Parse(tt.expr)
			if err != nil {
				t.Fatalf("Parse failed: %v", err)
			}
			got := e.Prev(tt.start)
			if !got.Equal(tt.want) {
				t.Errorf("Prev() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestLeapYear(t *testing.T) {
	// 2024 is leap year. Feb has 29 days.
	start := time.Date(2023, 1, 1, 0, 0, 0, 0, time.UTC)
	expr := "0 0 29 2 *" // Feb 29 00:00

	e, err := cron.Parse(expr)
	if err != nil {
		t.Fatalf("Parse failed: %v", err)
	}

	next := e.Next(start)
	want := time.Date(2024, 2, 29, 0, 0, 0, 0, time.UTC)
	if !next.Equal(want) {
		t.Errorf("Next leap year = %v, want %v", next, want)
	}

	// Next after 2024-02-29 is 2028-02-29
	next2 := e.Next(next)
	want2 := time.Date(2028, 2, 29, 0, 0, 0, 0, time.UTC)
	if !next2.Equal(want2) {
		t.Errorf("Next leap year 2 = %v, want %v", next2, want2)
	}
}

func TestDescribe(t *testing.T) {
	tests := []struct {
		expr string
		want string
	}{
		{"* * * * *", "Second: 0 | Minute: * | Hour: * | Day of Month: * | Month: * | Day of Week: *"},
		{"*/15 * * * *", "Second: 0 | Minute: 0-45/15 | Hour: * | Day of Month: * | Month: * | Day of Week: *"},
		{"0 0 1 1 *", "Second: 0 | Minute: 0 | Hour: 0 | Day of Month: 1 | Month: JAN | Day of Week: *"},
		{"0 0 * * MON", "Second: 0 | Minute: 0 | Hour: 0 | Day of Month: * | Month: * | Day of Week: MON"},
		{"0 0 1,15 * *", "Second: 0 | Minute: 0 | Hour: 0 | Day of Month: 1,15 | Month: * | Day of Week: *"},
	}

	for _, tt := range tests {
		t.Run(tt.expr, func(t *testing.T) {
			e, err := cron.Parse(tt.expr)
			if err != nil {
				t.Fatalf("Parse failed: %v", err)
			}
			got := e.Describe()
			if got != tt.want {
				t.Errorf("Describe() = %q, want %q", got, tt.want)
			}
		})
	}
}
