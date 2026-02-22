package proxy

import (
	"crypto/tls"
	"encoding/hex"
	"fmt"
	"io"
	"log"
	"math/rand"
	"net"
	"time"
)

// Config holds the configuration for the ProxyServer
type Config struct {
	LocalAddr  string
	RemoteAddr string
	TLSCert    string
	TLSKey     string
	Delay      time.Duration
	DropRate   float64
}

// ProxyServer handles the TCP proxying
type ProxyServer struct {
	config Config
}

// NewProxyServer creates a new ProxyServer instance
func NewProxyServer(config Config) *ProxyServer {
	return &ProxyServer{
		config: config,
	}
}

// Start begins listening for connections
func (s *ProxyServer) Start() error {
	var listener net.Listener
	var err error

	if s.config.TLSCert != "" && s.config.TLSKey != "" {
		// TLS Termination
		cert, err := tls.LoadX509KeyPair(s.config.TLSCert, s.config.TLSKey)
		if err != nil {
			return fmt.Errorf("failed to load TLS pair: %w", err)
		}
		tlsConfig := &tls.Config{Certificates: []tls.Certificate{cert}}
		listener, err = tls.Listen("tcp", s.config.LocalAddr, tlsConfig)
	} else {
		// Standard TCP
		listener, err = net.Listen("tcp", s.config.LocalAddr)
	}

	if err != nil {
		return fmt.Errorf("failed to listen on %s: %w", s.config.LocalAddr, err)
	}
	defer listener.Close()

	log.Printf("Listening on %s, forwarding to %s", s.config.LocalAddr, s.config.RemoteAddr)

	for {
		conn, err := listener.Accept()
		if err != nil {
			log.Printf("Error accepting connection: %v", err)
			continue
		}
		go s.handleConnection(conn)
	}
}

func (s *ProxyServer) handleConnection(clientConn net.Conn) {
	// Ensure connection is closed when done
	defer clientConn.Close()

	clientAddr := clientConn.RemoteAddr().String()

	// Chaos: Connection Drop
	if s.shouldDrop() {
		log.Printf("Chaos: Dropping connection from %s", clientAddr)
		return
	}

	// Chaos: Connection Delay
	if s.config.Delay > 0 {
		log.Printf("Chaos: Delaying connection from %s by %v", clientAddr, s.config.Delay)
		time.Sleep(s.config.Delay)
	}

	remoteConn, err := net.Dial("tcp", s.config.RemoteAddr)
	if err != nil {
		log.Printf("Failed to connect to remote %s: %v", s.config.RemoteAddr, err)
		return
	}
	defer remoteConn.Close()

	log.Printf("New connection: %s -> %s", clientAddr, s.config.RemoteAddr)

	// Bi-directional copy
	// We use channels to signal completion or error
	// Channel of size 2 to prevent blocking if both fail simultaneously
	errChan := make(chan error, 2)

	go s.pipe(clientConn, remoteConn, "Client->Server", errChan)
	go s.pipe(remoteConn, clientConn, "Server->Client", errChan)

	// Wait for the first error (which includes EOF)
	// As soon as one side closes, we close the whole connection
	<-errChan
	log.Printf("Connection closed: %s", clientAddr)
}

func (s *ProxyServer) pipe(src, dst net.Conn, direction string, errChan chan<- error) {
	buf := make([]byte, 32*1024) // 32KB buffer
	for {
		n, err := src.Read(buf)
		if n > 0 {
			// Log Data
			s.logData(direction, buf[:n])

			// Write to destination
			_, wErr := dst.Write(buf[:n])
			if wErr != nil {
				errChan <- wErr
				return
			}
		}
		if err != nil {
			// EOF is expected when connection closes gracefully
			if err != io.EOF {
				log.Printf("Read error %s: %v", direction, err)
			}
			errChan <- err
			return
		}
	}
}

func (s *ProxyServer) logData(direction string, data []byte) {
	// Log metadata and hex dump together to stderr to ensure atomicity and correct stream
	log.Printf("[%s] %d bytes\n%s", direction, len(data), hex.Dump(data))
}

func (s *ProxyServer) shouldDrop() bool {
	if s.config.DropRate <= 0 {
		return false
	}
	// Use global rand which is thread-safe
	return rand.Float64() < s.config.DropRate
}
