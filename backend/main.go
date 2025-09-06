package main

import (
	"log"
	"url-shortener/config"
	"url-shortener/database"
	"url-shortener/handlers"
	"url-shortener/services"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
    // Load configuration
    cfg := config.LoadConfig()

    // Initialize Redis
    if err := database.InitRedis(cfg); err != nil {
        log.Fatal("Failed to initialize Redis:", err)
    }

    // Initialize services
    urlService := services.NewURLService(cfg.BaseURL)

    // Initialize handlers
    urlHandler := handlers.NewURLHandler(urlService)

    // Initialize Gin router
    r := gin.Default()

    // CORS middleware
    r.Use(cors.New(cors.Config{
        AllowOrigins:     []string{"http://localhost:3000", "https://your-frontend-domain.com"},
        AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
        AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
        ExposeHeaders:    []string{"Content-Length"},
        AllowCredentials: true,
    }))

    // API routes
    api := r.Group("/api/v1")
    {
        api.POST("/shorten", urlHandler.ShortenURL)
        api.GET("/stats/:key", urlHandler.GetURLStats)
    }

    // Redirect route (direct access)
    r.GET("/:key", urlHandler.RedirectURL)

    // Health check
    r.GET("/health", func(c *gin.Context) {
        c.JSON(200, gin.H{"status": "ok"})
    })

    log.Printf("Server starting on port %s", cfg.ServerPort)
    log.Fatal(r.Run(cfg.ServerPort))
}
