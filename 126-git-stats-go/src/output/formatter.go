package output

import (
	"encoding/json"
	"fmt"
	"os"
	"sort"
	"strconv"

	"github.com/jules/126-git-stats-go/src/stats"
	"github.com/olekukonko/tablewriter"
)

// PrintJSON formats the stats as JSON to stdout
func PrintJSON(s *stats.Stats) error {
	enc := json.NewEncoder(os.Stdout)
	enc.SetIndent("", "  ")
	return enc.Encode(s)
}

// PrintTable formats the stats as ASCII tables to stdout
func PrintTable(s *stats.Stats) {
	fmt.Println("=== Author Activity ===")
	printAuthorTable(s)
	fmt.Println()

	fmt.Println("=== Top File Hotspots (by changes) ===")
	printFileTable(s)
	fmt.Println()

	fmt.Println("=== Daily Activity (Last 10 Days) ===")
	printDailyActivityTable(s)
}

func printAuthorTable(s *stats.Stats) {
	table := tablewriter.NewWriter(os.Stdout)
	// Header
	table.Header("Author", "Total Commits")

	var authors []*stats.AuthorActivity
	for _, a := range s.Authors {
		authors = append(authors, a)
	}
	// Sort by total commits descending, then Author name ascending
	sort.Slice(authors, func(i, j int) bool {
		if authors[i].TotalCommits == authors[j].TotalCommits {
			return authors[i].Author < authors[j].Author
		}
		return authors[i].TotalCommits > authors[j].TotalCommits
	})

	for _, a := range authors {
		_ = table.Append(a.Author, strconv.Itoa(a.TotalCommits))
	}
	_ = table.Render()
}

func printFileTable(s *stats.Stats) {
	table := tablewriter.NewWriter(os.Stdout)
	table.Header("File", "Changes", "Added", "Deleted")

	var files []*stats.FileStats
	for _, f := range s.Files {
		files = append(files, f)
	}
	// Sort by changes descending, then File Path ascending
	sort.Slice(files, func(i, j int) bool {
		if files[i].Changes == files[j].Changes {
			return files[i].Path < files[j].Path
		}
		return files[i].Changes > files[j].Changes
	})

	// Limit to top 20
	limit := 20
	if len(files) < limit {
		limit = len(files)
	}

	for _, f := range files[:limit] {
		_ = table.Append(
			f.Path,
			strconv.Itoa(f.Changes),
			strconv.Itoa(f.Added),
			strconv.Itoa(f.Deleted),
		)
	}
	_ = table.Render()
}

func printDailyActivityTable(s *stats.Stats) {
	table := tablewriter.NewWriter(os.Stdout)
	table.Header("Date", "Added", "Deleted")

	var days []*stats.DailyLines
	for _, d := range s.ActivityHistory {
		days = append(days, d)
	}
	// Sort by date descending
	sort.Slice(days, func(i, j int) bool {
		return days[i].Date > days[j].Date
	})

	limit := 10
	if len(days) < limit {
		limit = len(days)
	}

	for _, d := range days[:limit] {
		_ = table.Append(
			d.Date,
			strconv.Itoa(d.Added),
			strconv.Itoa(d.Deleted),
		)
	}
	_ = table.Render()
}
