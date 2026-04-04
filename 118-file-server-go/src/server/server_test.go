package server

import (
	"bytes"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestBasicAuthMiddleware(t *testing.T) {
	cfg := Config{Username: "admin", Password: "password"}
	srv := New(cfg)

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	ts := httptest.NewServer(srv.BasicAuthMiddleware(handler))
	defer ts.Close()

	// Test without auth
	resp, err := http.Get(ts.URL)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Expected 401, got %d", resp.StatusCode)
	}

	// Test with correct auth
	req, _ := http.NewRequest("GET", ts.URL, nil)
	req.SetBasicAuth("admin", "password")
	client := &http.Client{}
	resp, err = client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusOK {
		t.Errorf("Expected 200, got %d", resp.StatusCode)
	}
}

func TestUploadHandler(t *testing.T) {
	// Setup temp dir
	tmpDir, err := os.MkdirTemp("", "server-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	cfg := Config{Root: tmpDir}
	srv := New(cfg)

	// Create a multipart form
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	part, err := writer.CreateFormFile("file", "test.txt")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write([]byte("hello world")); err != nil {
		t.Fatal(err)
	}
	writer.Close()

	req := httptest.NewRequest("POST", "/upload", body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	w := httptest.NewRecorder()

	srv.handleUpload(w, req)

	if w.Code != http.StatusCreated {
		t.Errorf("Expected 201, got %d. Body: %s", w.Code, w.Body.String())
	}

	// Verify file exists
	content, err := os.ReadFile(filepath.Join(tmpDir, "test.txt"))
	if err != nil {
		t.Fatal("File not created")
	}
	if string(content) != "hello world" {
		t.Errorf("File content mismatch")
	}
}

func TestUploadHandlerPathTraversal(t *testing.T) {
	// Setup temp dir
	tmpDir, err := os.MkdirTemp("", "server-test")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(tmpDir)

	cfg := Config{Root: tmpDir}
	srv := New(cfg)

	// Create a multipart form with malicious filename
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	// Trying to write outside root
	part, err := writer.CreateFormFile("file", "../../../etc/passwd")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := part.Write([]byte("hacked")); err != nil {
		t.Fatal(err)
	}
	writer.Close()

	req := httptest.NewRequest("POST", "/upload", body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	w := httptest.NewRecorder()

	srv.handleUpload(w, req)

	// Since we sanitize with filepath.Base, it should succeed but write to root/passwd
	if w.Code != http.StatusCreated {
		t.Errorf("Expected 201 (sanitized), got %d", w.Code)
	}

	// Check where it wrote - should be in root/passwd
	if _, err := os.Stat(filepath.Join(tmpDir, "passwd")); os.IsNotExist(err) {
		t.Errorf("File not written to sanitized path")
	}
}

func TestCORSMiddleware(t *testing.T) {
	cfg := Config{}
	srv := New(cfg)

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	ts := httptest.NewServer(srv.CORSMiddleware(handler))
	defer ts.Close()

	// Test OPTIONS request
	req, _ := http.NewRequest("OPTIONS", ts.URL, nil)
	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	if resp.StatusCode != http.StatusOK {
		t.Errorf("Expected 200 for OPTIONS, got %d", resp.StatusCode)
	}
	if resp.Header.Get("Access-Control-Allow-Origin") != "*" {
		t.Errorf("Expected Access-Control-Allow-Origin: *")
	}
}
