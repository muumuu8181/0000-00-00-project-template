package tailer

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strconv"
	"sync"

	"github.com/fsnotify/fsnotify"
)

// Tailer watches a file and sends new lines to a channel.
type Tailer struct {
	FilePath   string
	CursorPath string
	Lines      chan string
	Errors     chan error

	done       chan struct{}
	wg         sync.WaitGroup
	watcher    *fsnotify.Watcher
	file       *os.File
	reader     *bufio.Reader
	offset     int64
	mu         sync.Mutex
}

// NewTailer creates a new Tailer instance.
func NewTailer(filePath string) (*Tailer, error) {
	absPath, err := filepath.Abs(filePath)
	if err != nil {
		return nil, err
	}

	return &Tailer{
		FilePath:   absPath,
		CursorPath: absPath + ".cursor",
		Lines:      make(chan string, 100),
		Errors:     make(chan error, 10),
		done:       make(chan struct{}),
	}, nil
}

// Start begins watching the file.
func (t *Tailer) Start() error {
	var err error
	t.watcher, err = fsnotify.NewWatcher()
	if err != nil {
		return err
	}

	// Load initial offset
	t.offset = t.loadOffset()

	// Watch the directory to handle file creation/rotation
	dir := filepath.Dir(t.FilePath)
	if err := t.watcher.Add(dir); err != nil {
		t.watcher.Close()
		return err
	}

	// Try to open the file if it exists
	if err := t.openFile(); err != nil {
		if !os.IsNotExist(err) {
            t.watcher.Close()
			return err
		}
        // File doesn't exist yet, we wait for creation event
	}

	t.wg.Add(1)
	go t.run()

	return nil
}

// Stop stops the tailer.
func (t *Tailer) Stop() {
	close(t.done)
	t.wg.Wait()
	t.cleanup()
}

func (t *Tailer) cleanup() {
	t.mu.Lock()
	defer t.mu.Unlock()

	if t.watcher != nil {
		t.watcher.Close()
	}
	if t.file != nil {
		t.file.Close()
	}
}

func (t *Tailer) run() {
	defer t.wg.Done()
    defer close(t.Lines)
    defer close(t.Errors)

	// Initial read if file is open
    t.readNewLines()

	for {
		select {
		case <-t.done:
			return
		case event, ok := <-t.watcher.Events:
			if !ok {
				return
			}

            // We care about events related to the target file
            if event.Name == t.FilePath {
                if event.Has(fsnotify.Write) {
                    t.readNewLines()
                } else if event.Has(fsnotify.Remove) || event.Has(fsnotify.Rename) {
                    // File rotated/deleted
                    t.handleRotation()
                } else if event.Has(fsnotify.Create) {
                     // New file created
                     t.handleCreation()
                }
            }
		case err, ok := <-t.watcher.Errors:
			if !ok {
				return
			}
			t.Errors <- err
		}
	}
}

func (t *Tailer) handleRotation() {
    t.mu.Lock()
    defer t.mu.Unlock()

    if t.file != nil {
        t.file.Close()
        t.file = nil
        t.reader = nil
    }
}

func (t *Tailer) handleCreation() {
    t.mu.Lock()
    t.offset = 0
    t.mu.Unlock()

    t.openFile()
    t.readNewLines()
}

func (t *Tailer) openFile() error {
    t.mu.Lock()
    defer t.mu.Unlock()

    // If already open, close it
    if t.file != nil {
        t.file.Close()
    }

    f, err := os.Open(t.FilePath)
    if err != nil {
        return err
    }

    // Seek to offset
    if t.offset > 0 {
        _, err = f.Seek(t.offset, io.SeekStart)
        if err != nil {
            t.offset = 0
            f.Seek(0, io.SeekStart)
        }
    }

    t.file = f
    t.reader = bufio.NewReader(f)
    return nil
}

func (t *Tailer) readNewLines() {
    t.mu.Lock()
    defer t.mu.Unlock()

    if t.file == nil || t.reader == nil {
        return
    }

    for {
        line, err := t.reader.ReadString('\n')
        if err != nil {
            if err == io.EOF {
                if len(line) > 0 {
                    // Partial line logic.
                    // Reset to start of this partial read so next read gets the whole thing.
                    t.file.Seek(t.offset, io.SeekStart)
                    t.reader.Reset(t.file)
                }
                break
            }
            t.Errors <- err
            break
        }

        t.Lines <- line
        t.offset += int64(len(line))
        t.saveOffset()
    }
}

func (t *Tailer) loadOffset() int64 {
    data, err := os.ReadFile(t.CursorPath)
    if err != nil {
        return 0
    }
    offset, err := strconv.ParseInt(string(data), 10, 64)
    if err != nil {
        return 0
    }
    return offset
}

func (t *Tailer) saveOffset() {
    // Determine where to save? Prompt says "recovers on restart".
    _ = os.WriteFile(t.CursorPath, []byte(fmt.Sprintf("%d", t.offset)), 0644)
}
