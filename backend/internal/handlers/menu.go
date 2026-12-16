package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/services"
)

type MenuHandler struct {
	menuService *services.MenuService
}

func NewMenuHandler(menuService *services.MenuService) *MenuHandler {
	return &MenuHandler{menuService: menuService}
}

func (h *MenuHandler) CreateMenuItem(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	var req models.CreateMenuItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	item, err := h.menuService.CreateMenuItem(cartID, userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, models.SuccessResponse{
		Message: "Menu item created successfully",
		Data:    item,
	})
}

func (h *MenuHandler) UpdateMenuItem(c *gin.Context) {
	itemID := c.Param("item_id")
	userID := c.GetString("user_id")

	var req models.UpdateMenuItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	item, err := h.menuService.UpdateMenuItem(itemID, userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Menu item updated successfully",
		Data:    item,
	})
}

func (h *MenuHandler) DeleteMenuItem(c *gin.Context) {
	itemID := c.Param("item_id")
	userID := c.GetString("user_id")

	err := h.menuService.DeleteMenuItem(itemID, userID)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Menu item deleted successfully",
	})
}
