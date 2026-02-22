package cron

import (
	"time"
)

func (e *Expression) next(t time.Time) time.Time {
	// Start from the next second
	t = t.Truncate(time.Second).Add(time.Second)
	yearLimit := t.Year() + 5

	for t.Year() <= yearLimit {
		// Month
		if (1<<uint(t.Month()) & e.Month) == 0 {
			nextMonth := findNextBit(e.Month, int(t.Month()), 1, 12)
			if nextMonth == -1 {
				t = time.Date(t.Year()+1, 1, 1, 0, 0, 0, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), time.Month(nextMonth), 1, 0, 0, 0, 0, t.Location())
			continue
		}

		// Day
		dom := t.Day()
		dow := int(t.Weekday())
		domMatch := (1<<uint(dom)&e.Dom) != 0
		dowMatch := (1<<uint(dow)&e.Dow) != 0

		dayMatch := false
		if e.DomStar && e.DowStar {
			dayMatch = true
		} else if e.DomStar {
			dayMatch = dowMatch
		} else if e.DowStar {
			dayMatch = domMatch
		} else {
			dayMatch = domMatch || dowMatch
		}

		if !dayMatch {
			t = time.Date(t.Year(), t.Month(), t.Day()+1, 0, 0, 0, 0, t.Location())
			continue
		}

		// Hour
		if (1<<uint(t.Hour()) & e.Hour) == 0 {
			nextHour := findNextBit(e.Hour, t.Hour(), 0, 23)
			if nextHour == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day()+1, 0, 0, 0, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), nextHour, 0, 0, 0, t.Location())
			continue
		}

		// Minute
		if (1<<uint(t.Minute()) & e.Minute) == 0 {
			nextMinute := findNextBit(e.Minute, t.Minute(), 0, 59)
			if nextMinute == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour()+1, 0, 0, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), nextMinute, 0, 0, t.Location())
			continue
		}

		// Second
		if (1<<uint(t.Second()) & e.Second) == 0 {
			nextSecond := findNextBit(e.Second, t.Second(), 0, 59)
			if nextSecond == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), t.Minute()+1, 0, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), t.Minute(), nextSecond, 0, t.Location())
			continue
		}

		return t
	}
	return time.Time{}
}

func (e *Expression) prev(t time.Time) time.Time {
	// Start from the previous second
	t = t.Truncate(time.Second).Add(-time.Second)
	yearLimit := t.Year() - 5

	for t.Year() >= yearLimit {
		// Month
		if (1<<uint(t.Month()) & e.Month) == 0 {
			prevMonth := findPrevBit(e.Month, int(t.Month()), 1, 12)
			if prevMonth == -1 {
				t = time.Date(t.Year()-1, 12, 31, 23, 59, 59, 0, t.Location())
				continue
			}
			// Last day of prevMonth
			t = time.Date(t.Year(), time.Month(prevMonth)+1, 0, 23, 59, 59, 0, t.Location())
			continue
		}

		// Day
		dom := t.Day()
		dow := int(t.Weekday())
		domMatch := (1<<uint(dom)&e.Dom) != 0
		dowMatch := (1<<uint(dow)&e.Dow) != 0

		dayMatch := false
		if e.DomStar && e.DowStar {
			dayMatch = true
		} else if e.DomStar {
			dayMatch = dowMatch
		} else if e.DowStar {
			dayMatch = domMatch
		} else {
			dayMatch = domMatch || dowMatch
		}

		if !dayMatch {
			t = time.Date(t.Year(), t.Month(), t.Day()-1, 23, 59, 59, 0, t.Location())
			continue
		}

		// Hour
		if (1<<uint(t.Hour()) & e.Hour) == 0 {
			prevHour := findPrevBit(e.Hour, t.Hour(), 0, 23)
			if prevHour == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day()-1, 23, 59, 59, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), prevHour, 59, 59, 0, t.Location())
			continue
		}

		// Minute
		if (1<<uint(t.Minute()) & e.Minute) == 0 {
			prevMinute := findPrevBit(e.Minute, t.Minute(), 0, 59)
			if prevMinute == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour()-1, 59, 59, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), prevMinute, 59, 0, t.Location())
			continue
		}

		// Second
		if (1<<uint(t.Second()) & e.Second) == 0 {
			prevSecond := findPrevBit(e.Second, t.Second(), 0, 59)
			if prevSecond == -1 {
				t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), t.Minute()-1, 59, 0, t.Location())
				continue
			}
			t = time.Date(t.Year(), t.Month(), t.Day(), t.Hour(), t.Minute(), prevSecond, 0, t.Location())
			continue
		}

		return t
	}
	return time.Time{}
}

func findNextBit(bits uint64, start, min, max int) int {
	for i := start + 1; i <= max; i++ {
		if (bits & (1 << uint(i))) != 0 {
			return i
		}
	}
	return -1
}

func findPrevBit(bits uint64, start, min, max int) int {
	for i := start - 1; i >= min; i-- {
		if (bits & (1 << uint(i))) != 0 {
			return i
		}
	}
	return -1
}
