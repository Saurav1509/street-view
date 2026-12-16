package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/services"
)

type CartHandler struct {
	cartService *services.CartService
	menuService *services.MenuService
}

func NewCartHandler(cartService *services.CartService, menuService *services.MenuService) *CartHandler {
	return &CartHandler{
		cartService: cartService,
		menuService: menuService,
	}
}

func (h *CartHandler) CreateCart(c *gin.Context) {
	var req models.CreateCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	userID := c.GetString("user_id")
	cart, err := h.cartService.CreateCart(userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, models.SuccessResponse{
		Message: "Cart created successfully",
		Data:    cart,
	})
}

func (h *CartHandler) GetMyCart(c *gin.Context) {
	userID := c.GetString("user_id")

	cart, err := h.cartService.GetCartByOwner(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, cart)
}

func (h *CartHandler) GetCartByID(c *gin.Context) {
	cartID := c.Param("id")

	cart, err := h.cartService.GetCartByID(cartID)
	if err != nil {
		c.JSON(http.StatusNotFound, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, cart)
}

func (h *CartHandler) UpdateCart(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	var req models.UpdateCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	cart, err := h.cartService.UpdateCart(cartID, userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Cart updated successfully",
		Data:    cart,
	})
}

func (h *CartHandler) UpdateLocation(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	var req models.UpdateCartLocationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	err := h.cartService.UpdateCartLocation(cartID, userID, req)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Location updated successfully",
	})
}

func (h *CartHandler) ToggleStatus(c *gin.Context) {
	cartID := c.Param("id")
	userID := c.GetString("user_id")

	var req models.ToggleCartStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	err := h.cartService.ToggleCartStatus(cartID, userID, req.IsOpen)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Cart status updated successfully",
	})
}

func (h *CartHandler) SearchCarts(c *gin.Context) {
	var req models.SearchCartsRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	carts, err := h.cartService.SearchCarts(req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, carts)
}

func (h *CartHandler) GetMenu(c *gin.Context) {
	cartID := c.Param("id")

	items, err := h.menuService.GetMenuItems(cartID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, items)
}
