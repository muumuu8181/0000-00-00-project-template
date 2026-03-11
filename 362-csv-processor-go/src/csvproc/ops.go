package csvproc

import "io"

// Filter returns a new Processor that filters rows based on a predicate.
// The predicate should return true to keep the row, false to discard it.
func (p *Processor) Filter(predicate func([]string) bool) *Processor {
	return &Processor{
		iter: &filterIterator{
			parent:    p.iter,
			predicate: predicate,
		},
	}
}

type filterIterator struct {
	parent    Iterator
	predicate func([]string) bool
}

func (it *filterIterator) Next() ([]string, error) {
	for {
		record, err := it.parent.Next()
		if err != nil {
			return nil, err
		}
		if it.predicate(record) {
			return record, nil
		}
	}
}

func (it *filterIterator) Headers() []string {
	return it.parent.Headers()
}

// Map returns a new Processor that transforms rows using a transform function.
// Note: This operation preserves the original headers. If the transformation changes
// the number or meaning of columns, use SetHeaders to update them.
func (p *Processor) Map(transform func([]string) []string) *Processor {
	return &Processor{
		iter: &mapIterator{
			parent:    p.iter,
			transform: transform,
		},
	}
}

type mapIterator struct {
	parent    Iterator
	transform func([]string) []string
}

func (it *mapIterator) Next() ([]string, error) {
	record, err := it.parent.Next()
	if err != nil {
		return nil, err
	}
	return it.transform(record), nil
}

func (it *mapIterator) Headers() []string {
	return it.parent.Headers()
}

// SetHeaders returns a new Processor with updated headers.
func (p *Processor) SetHeaders(headers []string) *Processor {
	return &Processor{
		iter: &headerOverrideIterator{
			parent:  p.iter,
			headers: headers,
		},
	}
}

type headerOverrideIterator struct {
	parent  Iterator
	headers []string
}

func (it *headerOverrideIterator) Next() ([]string, error) {
	return it.parent.Next()
}

func (it *headerOverrideIterator) Headers() []string {
	return it.headers
}

// Reduce aggregates the records into a single value.
// It consumes the stream.
func (p *Processor) Reduce(initial interface{}, reducer func(interface{}, []string) interface{}) (interface{}, error) {
	acc := initial
	for {
		record, err := p.iter.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		acc = reducer(acc, record)
	}
	return acc, nil
}
