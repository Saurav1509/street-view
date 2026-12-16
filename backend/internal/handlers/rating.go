package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/services"
)

type RatingHandler struct {
	ratingService *services.RatingService
}

func NewRatingHandler(ratingService *services.RatingService) *RatingHandler {
	return &RatingHandler{ratingService: ratingService}
}

func (h *RatingHandler) CreateRating(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	var req models.CreateRatingRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	rating, err := h.ratingService.CreateRating(cartID, userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, models.SuccessResponse{
		Message: "Rating submitted successfully",
		Data:    rating,
	})
}

func (h *RatingHandler) GetRatings(c *gin.Context) {
	cartID := c.Param("id")

	ratings, err := h.ratingService.GetRatings(cartID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, ratings)
}

type FavoriteHandler struct {
	favoriteService *services.FavoriteService
}

func NewFavoriteHandler(favoriteService *services.FavoriteService) *FavoriteHandler {
	return &FavoriteHandler{favoriteService: favoriteService}
}

func (h *FavoriteHandler) AddFavorite(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	err := h.favoriteService.AddFavorite(userID, cartID)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Cart added to favorites",
	})
}

func (h *FavoriteHandler) RemoveFavorite(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	err := h.favoriteService.RemoveFavorite(userID, cartID)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Cart removed from favorites",
	})
}

func (h *FavoriteHandler) GetFavorites(c *gin.Context) {
	userID := c.GetString("user_id")

	carts, err := h.favoriteService.GetUserFavorites(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, carts)
}

func (h *FavoriteHandler) CheckFavorite(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	isFavorite, err := h.favoriteService.IsFavorite(userID, cartID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"is_favorite": isFavorite})
}
