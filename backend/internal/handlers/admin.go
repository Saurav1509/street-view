package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/services"
)

type AdminHandler struct {
	adminService *services.AdminService
}

func NewAdminHandler(adminService *services.AdminService) *AdminHandler {
	return &AdminHandler{adminService: adminService}
}

func (h *AdminHandler) GetPendingCarts(c *gin.Context) {
	carts, err := h.adminService.GetPendingCarts()
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, carts)
}

func (h *AdminHandler) GetAllCarts(c *gin.Context) {
	carts, err := h.adminService.GetAllCarts()
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, carts)
}

func (h *AdminHandler) ApproveCart(c *gin.Context) {
	cartID := c.Param("id")

	var req models.ApproveCartRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	err := h.adminService.ApproveCart(cartID, req.Status)
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.SuccessResponse{
		Message: "Cart status updated successfully",
	})
}

func (h *AdminHandler) GenerateApprovalCodes(c *gin.Context) {
	userID := c.GetString("user_id")

	var req models.GenerateApprovalCodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{Error: err.Error()})
		return
	}

	codes, err := h.adminService.GenerateApprovalCodes(userID, req.Count)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusCreated, models.SuccessResponse{
		Message: "Approval codes generated successfully",
		Data:    codes,
	})
}

func (h *AdminHandler) GetApprovalCodes(c *gin.Context) {
	codes, err := h.adminService.GetApprovalCodes()
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{Error: err.Error()})
		return
	}

	c.JSON(http.StatusOK, codes)
}
