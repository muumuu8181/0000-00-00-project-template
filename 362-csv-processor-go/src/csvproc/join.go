package csvproc

import (
	"fmt"
	"io"
)

// Join performs an inner hash join between the current processor (left) and another processor (right).
// It loads the right processor's data into memory and streams the left processor's data.
// leftKeyIdx and rightKeyIdx specify the 0-based index of the column to join on.
func (p *Processor) Join(right *Processor, leftKeyIdx, rightKeyIdx int) (*Processor, error) {
	// Build hash map from right relation
	rightData := make(map[string][][]string)
	rightHeaders := right.iter.Headers()

	for {
		record, err := right.iter.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		if rightKeyIdx < 0 || rightKeyIdx >= len(record) {
			return nil, fmt.Errorf("right key index %d out of bounds", rightKeyIdx)
		}
		key := record[rightKeyIdx]
		rightData[key] = append(rightData[key], record)
	}

	// Combine headers
	leftHeaders := p.iter.Headers()
	newHeaders := make([]string, 0, len(leftHeaders)+len(rightHeaders))
	newHeaders = append(newHeaders, leftHeaders...)
	newHeaders = append(newHeaders, rightHeaders...)

	return &Processor{
		iter: &joinIterator{
			left:       p.iter,
			rightData:  rightData,
			leftKeyIdx: leftKeyIdx,
			headers:    newHeaders,
		},
	}, nil
}

type joinIterator struct {
	left       Iterator
	rightData  map[string][][]string
	leftKeyIdx int
	headers    []string

	// State for iterating matches
	currentLeft         []string
	currentRightMatches [][]string
	matchIndex          int
}

func (it *joinIterator) Next() ([]string, error) {
	// If we have pending matches for the current left record, return them
	if it.currentLeft != nil && it.matchIndex < len(it.currentRightMatches) {
		return it.emitMatch()
	}

	// Otherwise, fetch next left record
	for {
		leftRecord, err := it.left.Next()
		if err != nil {
			return nil, err
		}

		if it.leftKeyIdx < 0 || it.leftKeyIdx >= len(leftRecord) {
			return nil, fmt.Errorf("left key index %d out of bounds", it.leftKeyIdx)
		}

		key := leftRecord[it.leftKeyIdx]
		matches, found := it.rightData[key]
		if found {
			it.currentLeft = leftRecord
			it.currentRightMatches = matches
			it.matchIndex = 0
			return it.emitMatch()
		}
		// If not found, continue to next left record (Inner Join)
	}
}

func (it *joinIterator) emitMatch() ([]string, error) {
	rightRecord := it.currentRightMatches[it.matchIndex]
	it.matchIndex++

	// Merge records
	merged := make([]string, 0, len(it.currentLeft)+len(rightRecord))
	merged = append(merged, it.currentLeft...)
	merged = append(merged, rightRecord...)
	return merged, nil
}

func (it *joinIterator) Headers() []string {
	return it.headers
}
