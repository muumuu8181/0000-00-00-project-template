package server

import (
	"fmt"
	"html/template"
	"log"
	"net/http"
	"os"
	pathpkg "path"
	"path/filepath"
	"strings"

	"github.com/jules/markdown-server/src/render"
	"github.com/jules/markdown-server/src/search"
	"github.com/jules/markdown-server/src/watcher"
)

// Server serves markdown files.
type Server struct {
	Root     string
	Port     string
	Renderer *render.Renderer
	Indexer  *search.Indexer
	Watcher  *watcher.Watcher
	SSE      *SSEManager
}

// New creates a new Server.
func New(root, port string) (*Server, error) {
	w, err := watcher.New()
	if err != nil {
		return nil, err
	}
	return &Server{
		Root:     root,
		Port:     port,
		Renderer: render.New(),
		Indexer:  search.NewIndexer(),
		Watcher:  w,
		SSE:      NewSSEManager(),
	}, nil
}

// Start starts the server.
func (s *Server) Start() error {
	// Index initial files
	if err := s.Indexer.IndexDir(s.Root); err != nil {
		return fmt.Errorf("indexing failed: %w", err)
	}

	// Start watcher
	if err := s.Watcher.Watch(s.Root); err != nil {
		return fmt.Errorf("watcher failed: %w", err)
	}

	// Handle file changes
	go func() {
		for event := range s.Watcher.Events {
			log.Printf("File changed: %s", event)
			_ = s.Indexer.IndexDir(s.Root) // Re-index everything for simplicity
			s.SSE.Broadcast("reload")
		}
	}()

	go func() {
		for err := range s.Watcher.Errors {
			log.Printf("Watcher error: %v", err)
		}
	}()

	mux := http.NewServeMux()
	mux.HandleFunc("/", s.handleRequest)
	mux.Handle("/events", s.SSE)
	mux.HandleFunc("/search", s.handleSearch)

	log.Printf("Serving %s on http://localhost:%s", s.Root, s.Port)
	return http.ListenAndServe(":"+s.Port, mux)
}

func (s *Server) handleRequest(w http.ResponseWriter, r *http.Request) {
	// Clean path to prevent traversal
	cleanPath := pathpkg.Clean(r.URL.Path)

	// Map URL path to filesystem path
	fsPath := filepath.Join(s.Root, filepath.FromSlash(cleanPath))

	info, err := os.Stat(fsPath)
	if os.IsNotExist(err) {
		http.NotFound(w, r)
		return
	}
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if info.IsDir() {
		// Check for index files
		indexFiles := []string{"index.md", "README.md", "readme.md"}
		for _, name := range indexFiles {
			indexPath := filepath.Join(fsPath, name)
			if _, err := os.Stat(indexPath); err == nil {
				s.serveMarkdown(w, indexPath)
				return
			}
		}
		// List directory
		s.serveDir(w, fsPath, cleanPath)
		return
	}

	if strings.HasSuffix(strings.ToLower(fsPath), ".md") {
		s.serveMarkdown(w, fsPath)
		return
	}

	// Serve raw file
	http.ServeFile(w, r, fsPath)
}

func (s *Server) serveMarkdown(w http.ResponseWriter, path string) {
	content, err := os.ReadFile(path)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	htmlContent, err := s.Renderer.Render(content)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	data := PageData{
		Title:   filepath.Base(path),
		Content: template.HTML(htmlContent),
	}

	s.renderTemplate(w, data)
}

func (s *Server) serveDir(w http.ResponseWriter, fsPath, urlPath string) {
	entries, err := os.ReadDir(fsPath)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	var listBuilder strings.Builder
	for _, entry := range entries {
		name := entry.Name()
		if strings.HasPrefix(name, ".") {
			continue
		}

		href := pathpkg.Join(urlPath, name)
		displayName := name
		if entry.IsDir() {
			displayName += "/"
		}

		listBuilder.WriteString(fmt.Sprintf("<li><a href=\"%s\">%s</a></li>\n", href, displayName))
	}

	content := fmt.Sprintf("<h1>Index of %s</h1><ul>%s</ul>", urlPath, listBuilder.String())

	data := PageData{
		Title:   "Index of " + urlPath,
		Content: template.HTML(content),
	}

	s.renderTemplate(w, data)
}

func (s *Server) handleSearch(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query().Get("q")
	results := s.Indexer.Search(query)

	var htmlBuilder strings.Builder
	htmlBuilder.WriteString(fmt.Sprintf("<h1>Search Results for %q</h1>", query))
	htmlBuilder.WriteString("<ul>")

	if len(results) == 0 {
		htmlBuilder.WriteString("<p>No results found.</p>")
	}

	for _, res := range results {
		// Use forward slashes for URL
		urlPath := filepath.ToSlash(res.FilePath)
		if !strings.HasPrefix(urlPath, "/") {
			urlPath = "/" + urlPath
		}

		htmlBuilder.WriteString(fmt.Sprintf("<li><a href=\"%s\">%s</a><br><small>%s</small></li>",
			urlPath,
			res.FilePath,
			template.HTMLEscapeString(res.Snippet),
		))
	}
	htmlBuilder.WriteString("</ul>")

	data := PageData{
		Title:   "Search Results",
		Content: template.HTML(htmlBuilder.String()),
	}

	s.renderTemplate(w, data)
}

type PageData struct {
	Title   string
	Content template.HTML
}

const layout = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{.Title}}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 2rem; color: #333; }
        pre { background: #f6f8fa; padding: 1rem; overflow-x: auto; border-radius: 6px; }
        code { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace; font-size: 85%; }
        img { max-width: 100%; }
        nav { margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid #eaecef; display: flex; justify-content: space-between; align-items: center; }
        input[type="text"] { padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
        a { color: #0366d6; text-decoration: none; }
        a:hover { text-decoration: underline; }
        blockquote { border-left: 4px solid #dfe2e5; color: #6a737d; padding-left: 1rem; margin-left: 0; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 1rem; }
        th, td { border: 1px solid #dfe2e5; padding: 0.6rem 1rem; }
        th { background-color: #f6f8fa; }
    </style>
</head>
<body>
    <nav>
        <a href="/"><strong>Markdown Server</strong></a>
        <form action="/search" method="get">
            <input type="text" name="q" placeholder="Search..." value="">
        </form>
    </nav>
    <main>
        {{.Content}}
    </main>
    <script>
        const evtSource = new EventSource("/events");
        evtSource.onmessage = function(event) {
            console.log("Reloading due to change...");
            location.reload();
        };
        evtSource.onerror = function() {
            console.log("SSE connection error");
        };
    </script>
</body>
</html>
`

func (s *Server) renderTemplate(w http.ResponseWriter, data PageData) {
	tmpl, err := template.New("layout").Parse(layout)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := tmpl.Execute(w, data); err != nil {
		log.Printf("Template execution error: %v", err)
	}
}
