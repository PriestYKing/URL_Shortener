package utils

import (
	"crypto/rand"
	"math/big"
	"strings"
)

const base62Chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

func GenerateShortKey(length int) (string, error) {
    result := make([]byte, length)
    for i := range result {
        num, err := rand.Int(rand.Reader, big.NewInt(int64(len(base62Chars))))
        if err != nil {
            return "", err
        }
        result[i] = base62Chars[num.Int64()]
    }
    return string(result), nil
}

func IsValidBase62(s string) bool {
    for _, char := range s {
        if !strings.ContainsRune(base62Chars, char) {
            return false
        }
    }
    return true
}

func IsValidURL(url string) bool {
    return strings.HasPrefix(url, "http://") || strings.HasPrefix(url, "https://")
}
