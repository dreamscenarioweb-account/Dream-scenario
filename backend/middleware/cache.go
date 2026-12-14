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
}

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
		key := c.Request.URL.RequestURI()

		pc.mu.RLock()
		e, ok := pc.entries[key]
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
			pc.entries[key] = cacheEntry{
				status:      http.StatusOK,
				contentType: cw.Header().Get("Content-Type"),
				body:        cw.buf.Bytes(),
				expires:     time.Now().Add(pc.ttl),
			}
			pc.mu.Unlock()
		}
	}
}
