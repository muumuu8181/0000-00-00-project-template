package cmd

import (
	"fmt"
	"log"
	"os"

	"github.com/spf13/cobra"
	"github.com/jules/118-file-server-go/src/server"
)

var (
	port     string
	root     string
	username string
	password string
)

// rootCmd represents the base command when called without any subcommands
var rootCmd = &cobra.Command{
	Use:   "file-server",
	Short: "A simple static file server with upload capability",
	Long: `file-server is a lightweight static file server written in Go.
It supports directory listing, basic authentication, file uploads, CORS, and request logging.`,
	Run: func(cmd *cobra.Command, args []string) {
		cfg := server.Config{
			Port:     port,
			Root:     root,
			Username: username,
			Password: password,
		}

		srv := server.New(cfg)
		if err := srv.Start(); err != nil {
			log.Fatalf("Server error: %v", err)
		}
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}

func init() {
	rootCmd.Flags().StringVarP(&port, "port", "p", "8080", "Port to listen on")
	rootCmd.Flags().StringVarP(&root, "dir", "d", ".", "Directory to serve")
	rootCmd.Flags().StringVarP(&username, "user", "u", "", "Username for Basic Auth")
	rootCmd.Flags().StringVarP(&password, "pass", "w", "", "Password for Basic Auth")
}
