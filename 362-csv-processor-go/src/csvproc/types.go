package csvproc

// Iterator defines the interface for iterating over CSV records.
type Iterator interface {
	// Next returns the next record or an error.
	// returns io.EOF when done.
	Next() ([]string, error)
	// Headers returns the column names.
	Headers() []string
}
