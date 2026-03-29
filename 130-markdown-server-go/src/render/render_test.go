package render_test

import (
	"strings"
	"testing"

	"github.com/jules/markdown-server/src/render"
)

func TestRender(t *testing.T) {
	r := render.New()

	tests := []struct {
		name     string
		input    string
		contains []string
	}{
		{
			name:  "Header and Paragraph",
			input: "# Hello\n\nWorld",
			contains: []string{
				"<h1 id=\"hello\">Hello</h1>",
				"<p>World</p>",
			},
		},
		{
			name:  "Code Block",
			input: "```go\nfmt.Println(\"hi\")\n```",
			contains: []string{
				"<pre",
				"<code",
				"fmt",
				"Println",
			},
		},
		{
			name:     "Empty",
			input:    "",
			contains: []string{},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := r.Render([]byte(tt.input))
			if err != nil {
				t.Fatalf("Render() error = %v", err)
			}
			for _, s := range tt.contains {
				if !strings.Contains(got, s) {
					t.Errorf("Render() result missing expected string %q. Got:\n%s", s, got)
				}
			}
		})
	}
}
