package handlers

import (
	"net/http"
	"url-shortener/models"
	"url-shortener/services"

	"github.com/gin-gonic/gin"
)

type URLHandler struct {
    urlService *services.URLService
}

func NewURLHandler(urlService *services.URLService) *URLHandler {
    return &URLHandler{urlService: urlService}
}

func (h *URLHandler) ShortenURL(c *gin.Context) {
    var req models.ShortenRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": "Invalid request format",
            "details": err.Error(),
        })
        return
    }

    response, err := h.urlService.ShortenURL(&req)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, response)
}

func (h *URLHandler) RedirectURL(c *gin.Context) {
    shortKey := c.Param("key")
    if shortKey == "" {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": "Short key is required",
        })
        return
    }

    originalURL, err := h.urlService.GetOriginalURL(shortKey)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{
            "error": err.Error(),
        })
        return
    }

    c.Redirect(http.StatusMovedPermanently, originalURL)
}

func (h *URLHandler) GetURLStats(c *gin.Context) {
    shortKey := c.Param("key")
    if shortKey == "" {
        c.JSON(http.StatusBadRequest, gin.H{
            "error": "Short key is required",
        })
        return
    }

    stats, err := h.urlService.GetURLStats(shortKey)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{
            "error": err.Error(),
        })
        return
    }

    c.JSON(http.StatusOK, stats)
}
