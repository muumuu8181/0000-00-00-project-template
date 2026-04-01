package tests

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/pem"
	"fmt"
	"math/big"
	"net"
	"os"
	"testing"
	"time"

	"tcp-proxy/src/proxy"
)

// Helper: Start an echo server
func startEchoServer(t *testing.T) (string, func()) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("Failed to start echo server: %v", err)
	}

	go func() {
		for {
			conn, err := l.Accept()
			if err != nil {
				return
			}
			go func(c net.Conn) {
				defer c.Close()
				buf := make([]byte, 1024)
				for {
					n, err := c.Read(buf)
					if n > 0 {
						c.Write(buf[:n])
					}
					if err != nil {
						return
					}
				}
			}(conn)
		}
	}()

	return l.Addr().String(), func() { l.Close() }
}

func getFreePort() string {
	l, _ := net.Listen("tcp", "127.0.0.1:0")
	defer l.Close()
	return l.Addr().String()
}

func TestProxy_Normal(t *testing.T) {
	echoAddr, stopEcho := startEchoServer(t)
	defer stopEcho()

	freeAddr := getFreePort()
	// Sleep a bit to ensure port is released
	time.Sleep(10 * time.Millisecond)

	config := proxy.Config{
		LocalAddr:  freeAddr,
		RemoteAddr: echoAddr,
	}
	server := proxy.NewProxyServer(config)

	go func() {
		if err := server.Start(); err != nil {
			// Expected when we don't have a clean shutdown mechanism yet
			// t.Logf("Proxy server stopped: %v", err)
		}
	}()

	// Allow server to start
	time.Sleep(100 * time.Millisecond)

	conn, err := net.Dial("tcp", freeAddr)
	if err != nil {
		t.Fatalf("Failed to connect to proxy: %v", err)
	}
	defer conn.Close()

	msg := "Hello, World!"
	fmt.Fprint(conn, msg)

	reply := make([]byte, 1024)
	n, err := conn.Read(reply)
	if err != nil {
		t.Fatalf("Failed to read from proxy: %v", err)
	}

	if string(reply[:n]) != msg {
		t.Errorf("Expected '%s', got '%s'", msg, string(reply[:n]))
	}
}

func TestProxy_Delay(t *testing.T) {
	echoAddr, stopEcho := startEchoServer(t)
	defer stopEcho()

	freeAddr := getFreePort()
	time.Sleep(10 * time.Millisecond)

	delay := 200 * time.Millisecond
	config := proxy.Config{
		LocalAddr:  freeAddr,
		RemoteAddr: echoAddr,
		Delay:      delay,
	}
	server := proxy.NewProxyServer(config)

	go server.Start()
	time.Sleep(100 * time.Millisecond)

	start := time.Now()
	conn, err := net.Dial("tcp", freeAddr)
	if err != nil {
		t.Fatalf("Failed to connect to proxy: %v", err)
	}
	defer conn.Close()

	fmt.Fprint(conn, "ping")
	buf := make([]byte, 1024)
	conn.Read(buf)
	duration := time.Since(start)

	if duration < delay {
		t.Errorf("Expected delay of at least %v, got %v", delay, duration)
	}
}

func TestProxy_TLS(t *testing.T) {
	certFile, keyFile, err := generateCert(t)
	if err != nil {
		t.Fatalf("Failed to generate certs: %v", err)
	}
	defer os.Remove(certFile)
	defer os.Remove(keyFile)

	echoAddr, stopEcho := startEchoServer(t)
	defer stopEcho()

	freeAddr := getFreePort()
	time.Sleep(10 * time.Millisecond)

	config := proxy.Config{
		LocalAddr:  freeAddr,
		RemoteAddr: echoAddr,
		TLSCert:    certFile,
		TLSKey:     keyFile,
	}
	server := proxy.NewProxyServer(config)

	go server.Start()
	time.Sleep(100 * time.Millisecond)

	// Connect with TLS
	conf := &tls.Config{InsecureSkipVerify: true}
	conn, err := tls.Dial("tcp", freeAddr, conf)
	if err != nil {
		t.Fatalf("Failed to connect via TLS: %v", err)
	}
	defer conn.Close()

	msg := "Secure Message"
	conn.Write([]byte(msg))
	buf := make([]byte, 1024)
	n, _ := conn.Read(buf)

	if string(buf[:n]) != msg {
		t.Errorf("Expected '%s', got '%s'", msg, string(buf[:n]))
	}
}

func generateCert(t *testing.T) (string, string, error) {
	priv, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		return "", "", err
	}

	template := x509.Certificate{
		SerialNumber:          big.NewInt(1),
		Subject:               pkix.Name{Organization: []string{"Test Co"}},
		NotBefore:             time.Now(),
		NotAfter:              time.Now().Add(time.Hour),
		KeyUsage:              x509.KeyUsageKeyEncipherment | x509.KeyUsageDigitalSignature,
		ExtKeyUsage:           []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth},
		BasicConstraintsValid: true,
		DNSNames:              []string{"localhost"},
		IPAddresses:           []net.IP{net.ParseIP("127.0.0.1")},
	}

	derBytes, err := x509.CreateCertificate(rand.Reader, &template, &template, &priv.PublicKey, priv)
	if err != nil {
		return "", "", err
	}

	certOut, err := os.CreateTemp("", "cert.pem")
	if err != nil {
		return "", "", err
	}
	pem.Encode(certOut, &pem.Block{Type: "CERTIFICATE", Bytes: derBytes})
	certOut.Close()

	keyOut, err := os.CreateTemp("", "key.pem")
	if err != nil {
		return "", "", err
	}
	privBytes := x509.MarshalPKCS1PrivateKey(priv)
	pem.Encode(keyOut, &pem.Block{Type: "RSA PRIVATE KEY", Bytes: privBytes})
	keyOut.Close()

	return certOut.Name(), keyOut.Name(), nil
}
