package search

import (
	"sort"
	"strings"
)

// Result represents a search result.
type Result struct {
	FilePath string
	Snippet  string
	Score    int
}

// Search queries the index.
func (i *Indexer) Search(query string) []Result {
	i.mu.RLock()
	defer i.mu.RUnlock()

	terms := tokenize(query)
	if len(terms) == 0 {
		return nil
	}

	scores := make(map[string]int)
	for _, term := range terms {
		for _, path := range i.index[term] {
			scores[path]++
		}
	}

	var results []Result
	for path, score := range scores {
		if score > 0 {
			results = append(results, Result{
				FilePath: path,
				Snippet:  excerpt(i.files[path], terms[0]),
				Score:    score,
			})
		}
	}

	// Sort by score (desc) then path (asc)
	sort.Slice(results, func(a, b int) bool {
		if results[a].Score != results[b].Score {
			return results[a].Score > results[b].Score
		}
		return results[a].FilePath < results[b].FilePath
	})

	return results
}

// excerpt generates a snippet around the first occurrence of the term.
func excerpt(content string, term string) string {
	lowerContent := strings.ToLower(content)
	idx := strings.Index(lowerContent, term)

	if idx == -1 {
		if len(content) > 100 {
			return content[:100] + "..."
		}
		return content
	}

	const context = 40
	start := idx - context
	if start < 0 {
		start = 0
	}
	end := idx + len(term) + context
	if end > len(content) {
		end = len(content)
	}

	snippet := content[start:end]
	if start > 0 {
		snippet = "..." + snippet
	}
	if end < len(content) {
		snippet = snippet + "..."
	}
	return snippet
}
