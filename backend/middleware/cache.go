package middleware

import (
	"bytes"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

// PublicCache keeps a short-lived copy of public GET responses (hero slides,
// albums, settings, ...) in memory, so repeat visitors don't each wait for a
// fresh Firestore read. Any admin change (POST/PUT/PATCH/DELETE under
// /api/admin) clears the copy straight away, so edits still show up at once.
type PublicCache struct {
	ttl     time.Duration
	mu      sync.RWMutex
	entries map[string]cacheEntry
	// gen goes up on every Clear, so an answer that was being prepared while
	// an admin saved a change is not stored as if it were fresh.
	gen uint64
}

// maxEntries caps memory use; public pages only need a few dozen entries.
const maxEntries = 200

type cacheEntry struct {
	status      int
	contentType string
	body        []byte
	expires     time.Time
}

func NewPublicCache(ttl time.Duration) *PublicCache {
	return &PublicCache{ttl: ttl, entries: map[string]cacheEntry{}}
}

func (pc *PublicCache) Clear() {
	pc.mu.Lock()
	pc.entries = map[string]cacheEntry{}
	pc.gen++
	pc.mu.Unlock()
}

// InvalidateOnAdminWrite clears the cache after any successful admin change.
func (pc *PublicCache) InvalidateOnAdminWrite() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodOptions &&
			strings.HasPrefix(c.Request.URL.Path, "/api/admin") && c.Writer.Status() < 400 {
			pc.Clear()
		}
	}
}

type captureWriter struct {
	gin.ResponseWriter
	buf bytes.Buffer
}

func (w *captureWriter) Write(b []byte) (int, error) {
	w.buf.Write(b)
	return w.ResponseWriter.Write(b)
}

// Handler serves cached public GET responses.
func (pc *PublicCache) Handler() gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.Method != http.MethodGet {
			c.Next()
			return
		}
		// Key on the path only: public endpoints ignore query strings, and this
		// stops "?random=123" requests from filling memory.
		key := c.Request.URL.Path

		pc.mu.RLock()
		e, ok := pc.entries[key]
		startGen := pc.gen
		pc.mu.RUnlock()
		if ok && time.Now().Before(e.expires) {
			c.Header("X-Cache", "HIT")
			c.Data(e.status, e.contentType, e.body)
			c.Abort()
			return
		}

		cw := &captureWriter{ResponseWriter: c.Writer}
		c.Writer = cw
		c.Next()

		if cw.Status() == http.StatusOK {
			pc.mu.Lock()
			defer pc.mu.Unlock()
			if pc.gen != startGen {
				return // an admin change happened meanwhile; don't keep old data
			}
			if len(pc.entries) >= maxEntries {
				pc.entries = map[string]cacheEntry{}
			}
			pc.entries[key] = cacheEntry{
				status:      http.StatusOK,
				contentType: cw.Header().Get("Content-Type"),
				body:        cw.buf.Bytes(),
				expires:     time.Now().Add(pc.ttl),
			}
		}
	}
}
