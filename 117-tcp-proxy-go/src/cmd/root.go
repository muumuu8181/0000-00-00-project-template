package cmd

import (
	"log"
	"os"
	"time"

	"github.com/spf13/cobra"
	"tcp-proxy/src/proxy"
)

var (
	localAddr  string
	remoteAddr string
	tlsCert    string
	tlsKey     string
	delay      time.Duration
	dropRate   float64
)

// RootCmd represents the base command when called without any subcommands
var RootCmd = &cobra.Command{
	Use:   "tcp-proxy",
	Short: "A simple TCP proxy with hex/ASCII logging and chaos injection",
	Long: `tcp-proxy is a CLI tool that proxies TCP connections from a local address
to a remote address. It logs all traffic in Hex and ASCII format, and can optionally
terminate TLS, inject delays, or randomly drop connections for testing purposes.`,
	Run: func(cmd *cobra.Command, args []string) {
		config := proxy.Config{
			LocalAddr:  localAddr,
			RemoteAddr: remoteAddr,
			TLSCert:    tlsCert,
			TLSKey:     tlsKey,
			Delay:      delay,
			DropRate:   dropRate,
		}

		server := proxy.NewProxyServer(config)
		if err := server.Start(); err != nil {
			log.Fatalf("Proxy server error: %v", err)
		}
	},
}

// Execute adds all child commands to the root command and sets flags appropriately.
func Execute() {
	if err := RootCmd.Execute(); err != nil {
		os.Exit(1)
	}
}

func init() {
	RootCmd.Flags().StringVarP(&localAddr, "local-addr", "l", ":8080", "Local address to listen on")
	RootCmd.Flags().StringVarP(&remoteAddr, "remote-addr", "r", "", "Remote address to forward to (required)")
	RootCmd.Flags().StringVar(&tlsCert, "tls-cert", "", "Path to TLS certificate file (for TLS termination)")
	RootCmd.Flags().StringVar(&tlsKey, "tls-key", "", "Path to TLS key file (for TLS termination)")
	RootCmd.Flags().DurationVarP(&delay, "delay", "d", 0, "Delay to inject into connections (e.g. 100ms)")
	RootCmd.Flags().Float64Var(&dropRate, "drop-rate", 0.0, "Probability (0.0-1.0) of dropping a connection")

	if err := RootCmd.MarkFlagRequired("remote-addr"); err != nil {
		log.Fatalf("Failed to mark flag as required: %v", err)
	}
}
