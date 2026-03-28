package s3

import (
	"testing"

	"github.com/aws/aws-sdk-go-v2/service/s3"
)

func TestS3Storage_Root(t *testing.T) {
	client := &s3.Client{}

	tests := []struct {
		bucket   string
		prefix   string
		expected string
	}{
		{"bucket", "prefix", "s3://bucket/prefix/"},
		{"bucket", "prefix/", "s3://bucket/prefix/"},
		{"bucket", "/prefix", "s3://bucket/prefix/"},
		{"bucket", "", "s3://bucket/"},
	}

	for _, tt := range tests {
		s := New(client, tt.bucket, tt.prefix)
		if got := s.Root(); got != tt.expected {
			t.Errorf("Root() = %v, want %v", got, tt.expected)
		}
	}
}
