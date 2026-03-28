package watcher

import (
	"log"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/fsnotify/fsnotify"
)

// Watcher monitors files and directories for changes.
type Watcher struct {
	paths    []string
	fw       *fsnotify.Watcher
	onChange func()
	done     chan struct{}
	wg       sync.WaitGroup
}

// NewWatcher creates a new file watcher.
func NewWatcher(paths []string, onChange func()) (*Watcher, error) {
	fw, err := fsnotify.NewWatcher()
	if err != nil {
		return nil, err
	}

	return &Watcher{
		paths:    paths,
		fw:       fw,
		onChange: onChange,
		done:     make(chan struct{}),
	}, nil
}

// Start begins monitoring the specified paths.
func (w *Watcher) Start() error {
	for _, path := range w.paths {
		// Clean the path
		cleanPath := filepath.Clean(path)
		if err := w.fw.Add(cleanPath); err != nil {
			log.Printf("Warning: Failed to watch path %s: %v", cleanPath, err)
			continue
		}
		log.Printf("Watching %s", cleanPath)
	}

	w.wg.Add(1)
	go w.runLoop()

	return nil
}

// Stop stops the watcher.
func (w *Watcher) Stop() error {
	close(w.done)
	err := w.fw.Close()
	w.wg.Wait()
	return err
}

func (w *Watcher) runLoop() {
	defer w.wg.Done()

	var (
		timer     *time.Timer
		debounce  = 500 * time.Millisecond
	)

	for {
		select {
		case <-w.done:
			return
		case event, ok := <-w.fw.Events:
			if !ok {
				return
			}

			// Filter events if needed (e.g., ignore CHMOD if desired, strictly speaking Create/Write/Remove/Rename are changes)
			if event.Op&(fsnotify.Write|fsnotify.Create|fsnotify.Remove|fsnotify.Rename) == 0 {
				continue
			}

			// Ignore temporary files or git files if necessary, but for now we trust the user's config.
			// Maybe ignore .swp or similar?
			if strings.HasSuffix(event.Name, "~") || strings.HasSuffix(event.Name, ".swp") {
				continue
			}

			log.Printf("File changed: %s (%v)", event.Name, event.Op)

			// Debounce logic
			if timer != nil {
				timer.Stop()
			}
			timer = time.AfterFunc(debounce, func() {
				log.Println("Debounce timer fired, triggering restart...")
				w.onChange()
			})

		case err, ok := <-w.fw.Errors:
			if !ok {
				return
			}
			log.Printf("Watcher error: %v", err)
		}
	}
}
