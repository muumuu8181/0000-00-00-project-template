package output

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"io"
	"strconv"
	"strings"
	"text/tabwriter"

	"github.com/user/116-port-scanner-go/src/model"
)

// FormatResults formats the scan results based on the specified format and writes to w.
func FormatResults(w io.Writer, results []model.ScanResult, format string) error {
	switch strings.ToLower(format) {
	case "json":
		return printJSON(w, results)
	case "csv":
		return printCSV(w, results)
	case "text":
		return printText(w, results)
	default:
		return fmt.Errorf("unsupported format: %s", format)
	}
}

func printJSON(w io.Writer, results []model.ScanResult) error {
	encoder := json.NewEncoder(w)
	encoder.SetIndent("", "  ")
	return encoder.Encode(results)
}

func printCSV(w io.Writer, results []model.ScanResult) error {
	writer := csv.NewWriter(w)
	defer writer.Flush()

	// Write header
	if err := writer.Write([]string{"Port", "Protocol", "State", "Service", "Banner"}); err != nil {
		return err
	}

	// Write rows
	for _, r := range results {
		row := []string{
			strconv.Itoa(r.Port),
			r.Protocol,
			r.State,
			r.Service,
			r.Banner,
		}
		if err := writer.Write(row); err != nil {
			return err
		}
	}
	return nil
}

func printText(w io.Writer, results []model.ScanResult) error {
	tw := tabwriter.NewWriter(w, 0, 0, 3, ' ', 0)
	fmt.Fprintln(tw, "PORT\tPROTOCOL\tSTATE\tSERVICE\tBANNER")

	for _, r := range results {
		banner := r.Banner
		if len(banner) > 50 {
			banner = banner[:47] + "..."
		}
		// Replace tabs/newlines in banner to keep table format clean
		cleanBanner := strings.ReplaceAll(banner, "\t", " ")
		cleanBanner = strings.ReplaceAll(cleanBanner, "\n", " ")
		cleanBanner = strings.ReplaceAll(cleanBanner, "\r", "")

		fmt.Fprintf(tw, "%d\t%s\t%s\t%s\t%s\n", r.Port, r.Protocol, r.State, r.Service, cleanBanner)
	}
	return tw.Flush()
}
