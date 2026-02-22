package tests

import (
	"bytes"
	"context"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/jules/118-file-server-go/src/server"
)

func TestIntegration(t *testing.T) {
	// Setup temp dir for server root
	tmpDir, err := os.MkdirTemp("", "server-integration")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	// Create a dummy file in root
	err = os.WriteFile(filepath.Join(tmpDir, "index.html"), []byte("<html><body>Hello</body></html>"), 0644)
	if err != nil {
		t.Fatal(err)
	}

	cfg := server.Config{
		Port:     "8081",
		Root:     tmpDir,
		Username: "admin",
		Password: "password",
	}
	srv := server.New(cfg)

	go func() {
		if err := srv.Start(); err != nil {
			t.Logf("Server stopped: %v", err)
		}
	}()

	// Wait for server to start
	time.Sleep(200 * time.Millisecond)

	defer func() {
		if err := srv.Shutdown(context.Background()); err != nil {
			t.Logf("Shutdown error: %v", err)
		}
	}()

	baseURL := "http://localhost:8081"

	// 1. Test GET / without auth -> 401
	resp, err := http.Get(baseURL)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Expected 401, got %d", resp.StatusCode)
	}
	resp.Body.Close()

	// 2. Test GET / with auth -> 200
	req, _ := http.NewRequest("GET", baseURL, nil)
	req.SetBasicAuth("admin", "password")
	client := &http.Client{Timeout: 5 * time.Second}
	resp, err = client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusOK {
		t.Errorf("Expected 200, got %d", resp.StatusCode)
	}
	body, _ := io.ReadAll(resp.Body)
	resp.Body.Close()
	if !bytes.Contains(body, []byte("Hello")) {
		t.Errorf("Expected Hello in body, got %s", body)
	}

	// 3. Test Upload
	// Prepare multipart
	buf := &bytes.Buffer{}
	writer := multipart.NewWriter(buf)
	part, err := writer.CreateFormFile("file", "uploaded.txt")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write([]byte("uploaded content")); err != nil {
		t.Fatal(err)
	}
	writer.Close()

	req, _ = http.NewRequest("POST", baseURL+"/upload", buf)
	req.SetBasicAuth("admin", "password")
	req.Header.Set("Content-Type", writer.FormDataContentType())

	resp, err = client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusCreated {
		t.Errorf("Expected 201, got %d", resp.StatusCode)
	}
	resp.Body.Close()

	// 4. Verify uploaded file exists via GET
	req, _ = http.NewRequest("GET", baseURL+"/uploaded.txt", nil)
	req.SetBasicAuth("admin", "password")
	resp, err = client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusOK {
		t.Errorf("Expected 200 for uploaded file, got %d", resp.StatusCode)
	}
	body, _ = io.ReadAll(resp.Body)
	resp.Body.Close()
	if string(body) != "uploaded content" {
		t.Errorf("File content mismatch: %s", body)
	}
}
