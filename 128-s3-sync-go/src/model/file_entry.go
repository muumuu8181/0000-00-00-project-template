package model

import (
	"time"
)

// FileEntry represents a file in a storage system.
type FileEntry struct {
	// Path is the relative path of the file.
	Path string
	// Size is the size of the file in bytes.
	Size int64
	// Hash is the MD5 checksum of the file content.
	Hash string
	// ModTime is the last modification time of the file.
	ModTime time.Time
}
