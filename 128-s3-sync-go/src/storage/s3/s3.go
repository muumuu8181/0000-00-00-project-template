package s3

import (
	"context"
	"fmt"
	"io"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/feature/s3/manager"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"128-s3-sync-go/src/model"
)

// S3Storage implements the Storage interface for AWS S3.
type S3Storage struct {
	client     *s3.Client
	bucket     string
	prefix     string
	uploader   *manager.Uploader
}

// New creates a new S3Storage instance.
func New(client *s3.Client, bucket, prefix string) *S3Storage {
	// Ensure prefix doesn't have leading slash, but trailing slash is good for logic?
	// Usually S3 prefixes don't start with slash.
	prefix = strings.TrimPrefix(prefix, "/")
	if prefix != "" && !strings.HasSuffix(prefix, "/") {
		prefix = prefix + "/"
	}

	return &S3Storage{
		client:     client,
		bucket:     bucket,
		prefix:     prefix,
		uploader:   manager.NewUploader(client, func(u *manager.Uploader) {
			u.PartSize = 64 * 1024 * 1024 // 64MB part size to minimize multipart usage
		}),
	}
}

// Root returns the s3 uri.
func (s *S3Storage) Root() string {
	return fmt.Sprintf("s3://%s/%s", s.bucket, s.prefix)
}

// ListFiles lists objects in the bucket with the configured prefix.
func (s *S3Storage) ListFiles(ctx context.Context) (map[string]model.FileEntry, error) {
	files := make(map[string]model.FileEntry)
	paginator := s3.NewListObjectsV2Paginator(s.client, &s3.ListObjectsV2Input{
		Bucket: aws.String(s.bucket),
		Prefix: aws.String(s.prefix),
	})

	for paginator.HasMorePages() {
		page, err := paginator.NextPage(ctx)
		if err != nil {
			return nil, fmt.Errorf("failed to list objects: %w", err)
		}

		for _, obj := range page.Contents {
			key := aws.ToString(obj.Key)

			// Skip the directory object itself if it exists (e.g. "prefix/")
			if key == s.prefix {
				continue
			}

			// Calculate relative path
			relPath := strings.TrimPrefix(key, s.prefix)

			etag := aws.ToString(obj.ETag)
			// ETag is quoted, strip quotes
			etag = strings.Trim(etag, "\"")

			files[relPath] = model.FileEntry{
				Path:    relPath,
				Size:    aws.ToInt64(obj.Size),
				Hash:    etag,
				ModTime: aws.ToTime(obj.LastModified),
			}
		}
	}

	return files, nil
}

// Upload uploads a file to S3.
func (s *S3Storage) Upload(ctx context.Context, path string, body io.Reader) error {
	key := s.prefix + path
	// Use Uploader
	_, err := s.uploader.Upload(ctx, &s3.PutObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(key),
		Body:   body,
	})
	if err != nil {
		return fmt.Errorf("failed to upload object %s: %w", key, err)
	}
	return nil
}

// Download downloads a file from S3.
func (s *S3Storage) Download(ctx context.Context, path string, dest io.Writer) error {
	key := s.prefix + path

	// Use GetObject directly to support generic io.Writer
	resp, err := s.client.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(key),
	})
	if err != nil {
		return fmt.Errorf("failed to get object %s: %w", key, err)
	}
	defer resp.Body.Close()

	if _, err := io.Copy(dest, resp.Body); err != nil {
		return fmt.Errorf("failed to read object body: %w", err)
	}

	return nil
}

// Delete removes an object from S3.
func (s *S3Storage) Delete(ctx context.Context, path string) error {
	key := s.prefix + path
	_, err := s.client.DeleteObject(ctx, &s3.DeleteObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(key),
	})
	if err != nil {
		return fmt.Errorf("failed to delete object %s: %w", key, err)
	}
	return nil
}
