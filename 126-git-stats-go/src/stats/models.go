package stats

// AuthorActivity tracks daily commits for an author
type AuthorActivity struct {
	Author string `json:"author"`
	// Date (YYYY-MM-DD) -> Commit Count
	DailyCommits map[string]int `json:"daily_commits"`
	TotalCommits int            `json:"total_commits"`
}

// FileStats tracks changes to a specific file (Hotspots/Churn)
type FileStats struct {
	Path    string `json:"path"`
	Changes int    `json:"changes"` // Number of commits touching this file
	Added   int    `json:"added"`   // Total lines added
	Deleted int    `json:"deleted"` // Total lines deleted
}

// DailyLines tracks total lines added/deleted on a specific day
type DailyLines struct {
	Date    string `json:"date"` // YYYY-MM-DD
	Added   int    `json:"added"`
	Deleted int    `json:"deleted"`
}

// Stats holds the aggregated analysis results
type Stats struct {
	// key: Author Name
	Authors map[string]*AuthorActivity `json:"authors"`
	// key: File Path
	Files map[string]*FileStats `json:"files"`
	// key: Date (YYYY-MM-DD)
	ActivityHistory map[string]*DailyLines `json:"activity_history"`
}

// NewStats initializes a new Stats struct
func NewStats() *Stats {
	return &Stats{
		Authors:         make(map[string]*AuthorActivity),
		Files:           make(map[string]*FileStats),
		ActivityHistory: make(map[string]*DailyLines),
	}
}
