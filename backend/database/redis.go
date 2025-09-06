package database

import (
	"context"
	"fmt"
	"url-shortener/config"

	"github.com/go-redis/redis/v8"
)

var (
    RedisClient *redis.Client
    ctx = context.Background()
)

func InitRedis(cfg *config.Config) error {
    RedisClient = redis.NewClient(&redis.Options{
        Addr:     cfg.RedisAddr,
        Password: cfg.RedisPassword,
        DB:       cfg.RedisDB,
    })

    // Test connection
    _, err := RedisClient.Ping(ctx).Result()
    if err != nil {
        return fmt.Errorf("failed to connect to Redis: %v", err)
    }

    fmt.Println("Connected to Redis successfully")
    return nil
}

func GetRedisClient() *redis.Client {
    return RedisClient
}

func GetContext() context.Context {
    return ctx
}
