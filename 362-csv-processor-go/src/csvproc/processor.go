package csvproc

import (
	"encoding/csv"
	"io"
)

// Processor processes CSV data in a streaming fashion.
type Processor struct {
	iter Iterator
}

type csvIterator struct {
	reader  *csv.Reader
	headers []string
}

// Next returns the next record or an error.
func (it *csvIterator) Next() ([]string, error) {
	return it.reader.Read()
}

// Headers returns the column names.
func (it *csvIterator) Headers() []string {
	return it.headers
}

// NewProcessor creates a new Processor from an io.Reader.
// It assumes the first row is the header.
func NewProcessor(r io.Reader) (*Processor, error) {
	csvReader := csv.NewReader(r)
	// Read header immediately
	headers, err := csvReader.Read()
	if err != nil {
		return nil, err
	}
	return &Processor{
		iter: &csvIterator{
			reader:  csvReader,
			headers: headers,
		},
	}, nil
}

// Write writes the processed data to an io.Writer.
func (p *Processor) Write(w io.Writer) error {
	csvWriter := csv.NewWriter(w)
	defer csvWriter.Flush()

	// Write headers
	if err := csvWriter.Write(p.iter.Headers()); err != nil {
		return err
	}

	// Write records
	for {
		record, err := p.iter.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return err
		}
		if err := csvWriter.Write(record); err != nil {
			return err
		}
	}
	return csvWriter.Error()
}
