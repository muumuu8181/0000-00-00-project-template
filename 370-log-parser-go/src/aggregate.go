package logparser

import "fmt"

// Aggregator defines how to aggregate log entries.
type Aggregator interface {
	// Add adds a log entry to the aggregator.
	Add(*LogEntry)
	// Result returns the aggregation result.
	Result() interface{}
}

// CountAggregator counts the total number of log entries.
type CountAggregator struct {
	count int64
}

// NewCountAggregator creates a new CountAggregator.
func NewCountAggregator() *CountAggregator {
	return &CountAggregator{}
}

// Add implements the Aggregator interface.
func (a *CountAggregator) Add(e *LogEntry) {
	a.count++
}

// Result returns the total count as int64.
func (a *CountAggregator) Result() interface{} {
	return a.count
}

// FieldCountAggregator counts occurrences of a specific field's value.
type FieldCountAggregator struct {
	Field  string
	Counts map[string]int64
}

// NewFieldCountAggregator creates a new FieldCountAggregator.
func NewFieldCountAggregator(field string) *FieldCountAggregator {
	return &FieldCountAggregator{
		Field:  field,
		Counts: make(map[string]int64),
	}
}

// Add implements the Aggregator interface.
func (a *FieldCountAggregator) Add(e *LogEntry) {
	// Check standard fields first if they match common names
	var val string
	var found bool

	switch a.Field {
	case "level", "severity":
		val = e.Level
		found = val != ""
	case "message", "msg":
		val = e.Message
		found = val != ""
	default:
		// Check generic fields map
		if v, ok := e.Fields[a.Field]; ok {
			// Convert any type to string representation for aggregation
			val = fmt.Sprintf("%v", v)
			found = true
		}
	}

	if found {
		a.Counts[val]++
	}
}

// Result returns the map of counts.
func (a *FieldCountAggregator) Result() interface{} {
	return a.Counts
}
