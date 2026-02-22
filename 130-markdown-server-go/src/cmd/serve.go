package cmd

import (
	"log"

	"github.com/jules/markdown-server/src/server"
	"github.com/spf13/cobra"
)

var (
	port string
	dir  string
)

var serveCmd = &cobra.Command{
	Use:   "serve",
	Short: "Start the markdown server",
	Run: func(cmd *cobra.Command, args []string) {
		s, err := server.New(dir, port)
		if err != nil {
			log.Fatalf("Failed to initialize server: %v", err)
		}
		if err := s.Start(); err != nil {
			log.Fatalf("Server error: %v", err)
		}
	},
}

func init() {
	rootCmd.AddCommand(serveCmd)
	serveCmd.Flags().StringVarP(&port, "port", "p", "8080", "Port to serve on")
	serveCmd.Flags().StringVarP(&dir, "dir", "d", ".", "Directory to serve")
}
