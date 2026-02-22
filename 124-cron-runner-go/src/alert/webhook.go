package alert

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"
)

// AlertPayload defines the structure of the webhook JSON body.
type AlertPayload struct {
	JobName   string    `json:"job_name"`
	Status    string    `json:"status"` // "start", "success", "failure"
	Timestamp time.Time `json:"timestamp"`
	Output    string    `json:"output,omitempty"`
	Error     string    `json:"error,omitempty"`
}

// SendWebhook sends a JSON payload to the specified URL.
func SendWebhook(url string, jobName string, status string, output string, err error) {
	if url == "" {
		return
	}

	payload := AlertPayload{
		JobName:   jobName,
		Status:    status,
		Timestamp: time.Now(),
		Output:    output,
	}
	if err != nil {
		payload.Error = err.Error()
	}

	body, marshalErr := json.Marshal(payload)
	if marshalErr != nil {
		slog.Error("failed to marshal alert payload", "error", marshalErr)
		return
	}

	client := &http.Client{
		Timeout: 10 * time.Second,
	}

	resp, postErr := client.Post(url, "application/json", bytes.NewBuffer(body))
	if postErr != nil {
		slog.Error("failed to send webhook", "url", url, "error", postErr)
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		slog.Error("webhook returned error status", "url", url, "status", resp.StatusCode)
	} else {
		slog.Debug("webhook sent successfully", "url", url, "status", status)
	}
}
