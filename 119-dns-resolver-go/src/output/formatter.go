package output

import (
	"encoding/json"
	"io"
	"sort"

	"github.com/example/119-dns-resolver-go/src/model"
	"github.com/olekukonko/tablewriter"
)

// Formatter defines the interface for output formatting.
type Formatter interface {
	Format(results <-chan *model.DNSResult, w io.Writer) error
}

// JSONFormatter formats results as a JSON array.
type JSONFormatter struct{}

// Format implements the Formatter interface.
func (f *JSONFormatter) Format(results <-chan *model.DNSResult, w io.Writer) error {
	var allResults []*model.DNSResult
	for result := range results {
		allResults = append(allResults, result)
	}
	encoder := json.NewEncoder(w)
	encoder.SetIndent("", "  ")
	return encoder.Encode(allResults)
}

// TableFormatter formats results as an ASCII table.
type TableFormatter struct{}

// Format implements the Formatter interface.
func (f *TableFormatter) Format(results <-chan *model.DNSResult, w io.Writer) error {
	table := tablewriter.NewWriter(w)
	table.SetHeader([]string{"Domain", "Type", "Value", "Error"})
	table.SetAutoMergeCells(true)
	table.SetRowLine(true)

	// Buffer all results to allow sorting/grouping if needed, though tablewriter handles some merging.
	// But results come in random order due to concurrency.
	// To make the table look nice (grouped by domain), we should probably sort by domain.
	var allResults []*model.DNSResult
	for result := range results {
		allResults = append(allResults, result)
	}

	// Sort by domain
	sort.Slice(allResults, func(i, j int) bool {
		return allResults[i].Domain < allResults[j].Domain
	})

	for _, result := range allResults {
		// Collect all types we have data for
		typeMap := make(map[model.RecordType]bool)
		for t := range result.Records {
			typeMap[t] = true
		}
		for t := range result.Errors {
			typeMap[t] = true
		}

		// Sort types
		var types []string
		for t := range typeMap {
			types = append(types, string(t))
		}
		sort.Strings(types)

		if len(types) == 0 {
			table.Append([]string{result.Domain, "-", "-", "No records found"})
			continue
		}

		for _, tStr := range types {
			t := model.RecordType(tStr)
			values := result.Records[t]
			errStr := result.Errors[t]

			if len(values) > 0 {
				for _, val := range values {
					table.Append([]string{result.Domain, tStr, val, errStr})
				}
			} else {
				table.Append([]string{result.Domain, tStr, "-", errStr})
			}
		}
	}

	table.Render()
	return nil
}
