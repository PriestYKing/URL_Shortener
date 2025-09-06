package models

import (
	"time"
)

type URL struct {
    ID          string    `json:"id"`
    OriginalURL string    `json:"original_url"`
    ShortURL    string    `json:"short_url"`
    ShortKey    string    `json:"short_key"`
    CreatedAt   time.Time `json:"created_at"`
    ExpiresAt   *time.Time `json:"expires_at,omitempty"`
    ClickCount  int64     `json:"click_count"`
}

type ShortenRequest struct {
    URL       string `json:"url" binding:"required"`
    CustomKey string `json:"custom_key,omitempty"`
    ExpiresIn int64  `json:"expires_in,omitempty"` // seconds
}

type ShortenResponse struct {
    ShortURL  string `json:"short_url"`
    ShortKey  string `json:"short_key"`
    ExpiresAt *time.Time `json:"expires_at,omitempty"`
}

type URLStats struct {
    OriginalURL string    `json:"original_url"`
    ShortURL    string    `json:"short_url"`
    ClickCount  int64     `json:"click_count"`
    CreatedAt   time.Time `json:"created_at"`
    ExpiresAt   *time.Time `json:"expires_at,omitempty"`
}
