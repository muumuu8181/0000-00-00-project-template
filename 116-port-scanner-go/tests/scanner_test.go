package tests

import (
	"fmt"
	"net"
	"testing"
	"time"

	"github.com/user/116-port-scanner-go/src/model"
	"github.com/user/116-port-scanner-go/src/scanner"
)

func TestScanner_OpenPort(t *testing.T) {
	// Start a local listener
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("Failed to start listener: %v", err)
	}
	defer listener.Close()

	// Get the assigned port
	addr := listener.Addr().(*net.TCPAddr)
	port := addr.Port

	// Configure scanner
	config := model.ScanConfig{
		Host:        "127.0.0.1",
		Ports:       []int{port},
		Protocol:    "tcp",
		Timeout:     500,
		Concurrency: 1,
	}

	// Run scan
	s := scanner.NewScanner(config)
	results := s.Scan()

	// Verify results
	if len(results) != 1 {
		t.Errorf("Expected 1 result, got %d", len(results))
	} else {
		if results[0].Port != port {
			t.Errorf("Expected port %d, got %d", port, results[0].Port)
		}
		if results[0].State != "open" {
			t.Errorf("Expected state 'open', got '%s'", results[0].State)
		}
	}
}

func TestScanner_ClosedPort(t *testing.T) {
	// Pick a port likely to be closed (and check it isn't open)
	// Or just listen on one port and scan another.

	// Start a listener on a random port to ensure we have a valid host
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("Failed to start listener: %v", err)
	}
	defer listener.Close()

	addr := listener.Addr().(*net.TCPAddr)
	openPort := addr.Port
	closedPort := openPort + 1 // Hope this is closed.
	// To be safer, we can try to dial it first to ensure it fails.
	conn, err := net.DialTimeout("tcp", fmt.Sprintf("127.0.0.1:%d", closedPort), 100*time.Millisecond)
	if err == nil {
		conn.Close()
		t.Skip("Port intended to be closed is actually open, skipping test")
	}

	config := model.ScanConfig{
		Host:        "127.0.0.1",
		Ports:       []int{closedPort},
		Protocol:    "tcp",
		Timeout:     500,
		Concurrency: 1,
	}

	s := scanner.NewScanner(config)
	results := s.Scan()

	// Expect 0 results (since we filter for open ports)
	if len(results) != 0 {
		t.Errorf("Expected 0 results for closed port, got %d", len(results))
	}
}

func TestScanner_BannerGrabbing(t *testing.T) {
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("Failed to start listener: %v", err)
	}
	defer listener.Close()

	addr := listener.Addr().(*net.TCPAddr)
	port := addr.Port

	expectedBanner := "Welcome to Test Server"

	// Server handler
	go func() {
		conn, err := listener.Accept()
		if err != nil {
			return
		}
		defer conn.Close()
		conn.Write([]byte(expectedBanner))
	}()

	config := model.ScanConfig{
		Host:        "127.0.0.1",
		Ports:       []int{port},
		Protocol:    "tcp",
		Timeout:     1000,
		Concurrency: 1,
	}

	s := scanner.NewScanner(config)
	results := s.Scan()

	if len(results) != 1 {
		t.Fatalf("Expected 1 result, got %d", len(results))
	}

	if results[0].Banner != expectedBanner {
		t.Errorf("Expected banner '%s', got '%s'", expectedBanner, results[0].Banner)
	}
}
