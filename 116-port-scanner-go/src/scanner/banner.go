package scanner

import (
	"bufio"
	"fmt"
	"net"
	"strings"
	"time"
)

// GrabBanner attempts to read a service banner from the connection.
func GrabBanner(conn net.Conn, timeout time.Duration) string {
	if conn == nil {
		return ""
	}

	// Set a read deadline
	err := conn.SetReadDeadline(time.Now().Add(timeout))
	if err != nil {
		return ""
	}

	// Create a buffered reader
	reader := bufio.NewReader(conn)

	// Some services wait for input, others send immediately.
	// For a generic scanner, we just try to read.
	// We read a small chunk to get the initial greeting.
	buffer := make([]byte, 1024)
	n, err := reader.Read(buffer)
	if err != nil {
		// Try sending a generic probe for HTTP if reading fails immediately
		// (This is a simplified approach; a real scanner has protocol-specific probes)
		_, _ = conn.Write([]byte("HEAD / HTTP/1.0\r\n\r\n"))
		conn.SetReadDeadline(time.Now().Add(timeout))
		n, err = reader.Read(buffer)
		if err != nil {
			return ""
		}
	}

	return strings.TrimSpace(string(buffer[:n]))
}

// GetServiceName returns a common service name for a given port.
// This is a basic fallback map.
func GetServiceName(port int, protocol string) string {
	if protocol == "udp" {
		switch port {
		case 53:
			return "dns"
		case 123:
			return "ntp"
		case 161:
			return "snmp"
		}
	} else {
		switch port {
		case 21:
			return "ftp"
		case 22:
			return "ssh"
		case 23:
			return "telnet"
		case 25:
			return "smtp"
		case 53:
			return "dns"
		case 80:
			return "http"
		case 110:
			return "pop3"
		case 143:
			return "imap"
		case 443:
			return "https"
		case 3306:
			return "mysql"
		case 5432:
			return "postgresql"
		case 6379:
			return "redis"
		case 8080:
			return "http-alt"
		}
	}
	return fmt.Sprintf("unknown (%d/%s)", port, protocol)
}
