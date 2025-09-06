package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"time"
	"url-shortener/database"
	"url-shortener/models"
	"url-shortener/utils"
)

type URLService struct {
    baseURL string
}

func NewURLService(baseURL string) *URLService {
    return &URLService{baseURL: baseURL}
}

func (s *URLService) ShortenURL(req *models.ShortenRequest) (*models.ShortenResponse, error) {
    if !utils.IsValidURL(req.URL) {
        return nil, errors.New("invalid URL format")
    }

    var shortKey string
    var err error

    // Use custom key if provided
    if req.CustomKey != "" {
        if !utils.IsValidBase62(req.CustomKey) {
            return nil, errors.New("custom key contains invalid characters")
        }
        if len(req.CustomKey) < 4 || len(req.CustomKey) > 10 {
            return nil, errors.New("custom key must be between 4 and 10 characters")
        }
        
        // Check if custom key already exists
        exists, err := s.keyExists(req.CustomKey)
        if err != nil {
            return nil, err
        }
        if exists {
            return nil, errors.New("custom key already exists")
        }
        shortKey = req.CustomKey
    } else {
        // Generate unique short key
        shortKey, err = s.generateUniqueKey()
        if err != nil {
            return nil, err
        }
    }

    // Create URL object
    urlObj := &models.URL{
        ID:          shortKey,
        OriginalURL: req.URL,
        ShortURL:    fmt.Sprintf("%s/%s", s.baseURL, shortKey),
        ShortKey:    shortKey,
        CreatedAt:   time.Now(),
        ClickCount:  0,
    }

    // Set expiration if provided
    if req.ExpiresIn > 0 {
        expiresAt := time.Now().Add(time.Duration(req.ExpiresIn) * time.Second)
        urlObj.ExpiresAt = &expiresAt
    }

    // Store in Redis
    if err := s.storeURL(urlObj); err != nil {
        return nil, err
    }

    response := &models.ShortenResponse{
        ShortURL:  urlObj.ShortURL,
        ShortKey:  urlObj.ShortKey,
        ExpiresAt: urlObj.ExpiresAt,
    }

    return response, nil
}

func (s *URLService) GetOriginalURL(shortKey string) (string, error) {
    urlObj, err := s.getURL(shortKey)
    if err != nil {
        return "", err
    }

    // Check if URL has expired
    if urlObj.ExpiresAt != nil && time.Now().After(*urlObj.ExpiresAt) {
        s.deleteURL(shortKey) // Clean up expired URL
        return "", errors.New("URL has expired")
    }

    // Increment click count
    s.incrementClickCount(shortKey)

    return urlObj.OriginalURL, nil
}

func (s *URLService) GetURLStats(shortKey string) (*models.URLStats, error) {
    urlObj, err := s.getURL(shortKey)
    if err != nil {
        return nil, err
    }

    stats := &models.URLStats{
        OriginalURL: urlObj.OriginalURL,
        ShortURL:    urlObj.ShortURL,
        ClickCount:  urlObj.ClickCount,
        CreatedAt:   urlObj.CreatedAt,
        ExpiresAt:   urlObj.ExpiresAt,
    }

    return stats, nil
}

func (s *URLService) generateUniqueKey() (string, error) {
    maxAttempts := 10
    for i := 0; i < maxAttempts; i++ {
        key, err := utils.GenerateShortKey(6)
        if err != nil {
            return "", err
        }

        exists, err := s.keyExists(key)
        if err != nil {
            return "", err
        }

        if !exists {
            return key, nil
        }
    }
    return "", errors.New("failed to generate unique key")
}

func (s *URLService) keyExists(key string) (bool, error) {
    exists, err := database.RedisClient.Exists(database.GetContext(), key).Result()
    return exists > 0, err
}

func (s *URLService) storeURL(urlObj *models.URL) error {
    data, err := json.Marshal(urlObj)
    if err != nil {
        return err
    }

    ctx := database.GetContext()
    
    if urlObj.ExpiresAt != nil {
        ttl := time.Until(*urlObj.ExpiresAt)
        return database.RedisClient.Set(ctx, urlObj.ShortKey, data, ttl).Err()
    }

    return database.RedisClient.Set(ctx, urlObj.ShortKey, data, 0).Err()
}

func (s *URLService) getURL(key string) (*models.URL, error) {
    data, err := database.RedisClient.Get(database.GetContext(), key).Result()
    if err != nil {
        if err.Error() == "redis: nil" {
            return nil, errors.New("URL not found")
        }
        return nil, err
    }

    var urlObj models.URL
    if err := json.Unmarshal([]byte(data), &urlObj); err != nil {
        return nil, err
    }

    return &urlObj, nil
}

func (s *URLService) incrementClickCount(key string) error {
    urlObj, err := s.getURL(key)
    if err != nil {
        return err
    }

    urlObj.ClickCount++
    return s.storeURL(urlObj)
}

func (s *URLService) deleteURL(key string) error {
    return database.RedisClient.Del(database.GetContext(), key).Err()
}
