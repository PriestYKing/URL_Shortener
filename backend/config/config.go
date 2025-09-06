package config

import (
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
    RedisAddr     string
    RedisPassword string
    RedisDB       int
    ServerPort    string
    BaseURL       string
}

func LoadConfig() *Config {
    godotenv.Load()

    return &Config{
        RedisAddr:     getEnv("REDIS_ADDR", "localhost:6379"),
        RedisPassword: getEnv("REDIS_PASSWORD", ""),
        RedisDB:       0,
        ServerPort:    getEnv("SERVER_PORT", ":8080"),
        BaseURL:       getEnv("BASE_URL", "http://localhost:3000"),
    }
}

func getEnv(key, defaultValue string) string {
    if value := os.Getenv(key); value != "" {
        return value
    }
    return defaultValue
}
