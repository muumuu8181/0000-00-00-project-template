package cron

import (
	"errors"
	"time"
)

// Expression represents a parsed cron expression.
// It stores the allowed values for each field as a bitmask.
type Expression struct {
	Second uint64 // 0-59
	Minute uint64 // 0-59
	Hour   uint64 // 0-23
	Dom    uint64 // 1-31
	Month  uint64 // 1-12
	Dow    uint64 // 0-6 (Sunday=0)

	DomStar bool // True if DOM was "*"
	DowStar bool // True if DOW was "*"
}

// Errors
var (
	ErrInvalidExpression = errors.New("invalid cron expression")
	ErrInvalidField      = errors.New("invalid field value")
)

// Next returns the next occurrence after the given time.
func (e *Expression) Next(t time.Time) time.Time {
	return e.next(t)
}

// Prev returns the previous occurrence before the given time.
func (e *Expression) Prev(t time.Time) time.Time {
	return e.prev(t)
}

// Describe returns a plain English description of the cron expression.
func (e *Expression) Describe() string {
	return e.describe()
}
