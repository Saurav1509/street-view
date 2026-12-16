package services

import (
	"database/sql"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/streetview/backend/internal/database"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/utils"
)

type AdminService struct {
	db *database.DB
}

func NewAdminService(db *database.DB) *AdminService {
	return &AdminService{db: db}
}

func (s *AdminService) GetPendingCarts() ([]models.Cart, error) {
	query := `
		SELECT c.id, c.owner_id, c.name, c.description, c.food_category,
		       c.photos, c.is_open,
		       ST_Y(c.location::geometry) as latitude,
		       ST_X(c.location::geometry) as longitude,
		       c.status, c.average_rating, c.total_ratings,
		       c.created_at, c.updated_at
		FROM carts c
		WHERE c.status = $1
		ORDER BY c.created_at ASC
	`

	rows, err := s.db.Query(query, models.StatusPending)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch pending carts: %w", err)
	}
	defer rows.Close()

	carts := []models.Cart{}
	for rows.Next() {
		cart := models.Cart{}
		var lat, lng sql.NullFloat64
		var photos interface{}

		err := rows.Scan(
			&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
			&photos, &cart.IsOpen, &lat, &lng, &cart.Status, &cart.AverageRating,
			&cart.TotalRatings, &cart.CreatedAt, &cart.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan cart: %w", err)
		}

		cart.Photos = []string{}
		if lat.Valid && lng.Valid {
			cart.Latitude = &lat.Float64
			cart.Longitude = &lng.Float64
		}

		carts = append(carts, cart)
	}

	return carts, nil
}

func (s *AdminService) ApproveCart(cartID string, status models.CartStatus) error {
	if status != models.StatusApproved && status != models.StatusRejected {
		return errors.New("invalid status")
	}

	// Check if cart exists and is pending
	var currentStatus string
	err := s.db.QueryRow("SELECT status FROM carts WHERE id = $1", cartID).Scan(&currentStatus)
	if err == sql.ErrNoRows {
		return errors.New("cart not found")
	} else if err != nil {
		return fmt.Errorf("failed to verify cart: %w", err)
	}

	if currentStatus != string(models.StatusPending) {
		return errors.New("only pending carts can be approved or rejected")
	}

	_, err = s.db.Exec("UPDATE carts SET status = $1, updated_at = NOW() WHERE id = $2", status, cartID)
	if err != nil {
		return fmt.Errorf("failed to update cart status: %w", err)
	}

	return nil
}

func (s *AdminService) GenerateApprovalCodes(adminID string, count int) ([]models.ApprovalCode, error) {
	codes := []models.ApprovalCode{}

	for i := 0; i < count; i++ {
		code, err := utils.GenerateRandomCode(8)
		if err != nil {
			return nil, fmt.Errorf("failed to generate code: %w", err)
		}

		codeID := uuid.New().String()
		query := `
			INSERT INTO approval_codes (id, code, created_by)
			VALUES ($1, $2, $3)
			RETURNING id, code, is_used, created_by, created_at
		`

		approvalCode := models.ApprovalCode{}
		err = s.db.QueryRow(query, codeID, code, adminID).Scan(
			&approvalCode.ID, &approvalCode.Code, &approvalCode.IsUsed,
			&approvalCode.CreatedBy, &approvalCode.CreatedAt,
		)

		if err != nil {
			return nil, fmt.Errorf("failed to create approval code: %w", err)
		}

		codes = append(codes, approvalCode)
	}

	return codes, nil
}

func (s *AdminService) GetApprovalCodes() ([]models.ApprovalCode, error) {
	query := `
		SELECT id, code, is_used, used_by, created_by, created_at, used_at
		FROM approval_codes
		ORDER BY created_at DESC
	`

	rows, err := s.db.Query(query)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch approval codes: %w", err)
	}
	defer rows.Close()

	codes := []models.ApprovalCode{}
	for rows.Next() {
		code := models.ApprovalCode{}
		err := rows.Scan(
			&code.ID, &code.Code, &code.IsUsed, &code.UsedBy,
			&code.CreatedBy, &code.CreatedAt, &code.UsedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan approval code: %w", err)
		}
		codes = append(codes, code)
	}

	return codes, nil
}

func (s *AdminService) GetAllCarts() ([]models.Cart, error) {
	query := `
		SELECT c.id, c.owner_id, c.name, c.description, c.food_category,
		       c.photos, c.is_open,
		       ST_Y(c.location::geometry) as latitude,
		       ST_X(c.location::geometry) as longitude,
		       c.status, c.average_rating, c.total_ratings,
		       c.created_at, c.updated_at
		FROM carts c
		ORDER BY c.created_at DESC
	`

	rows, err := s.db.Query(query)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch carts: %w", err)
	}
	defer rows.Close()

	carts := []models.Cart{}
	for rows.Next() {
		cart := models.Cart{}
		var lat, lng sql.NullFloat64
		var photos interface{}

		err := rows.Scan(
			&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
			&photos, &cart.IsOpen, &lat, &lng, &cart.Status, &cart.AverageRating,
			&cart.TotalRatings, &cart.CreatedAt, &cart.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan cart: %w", err)
		}

		cart.Photos = []string{}
		if lat.Valid && lng.Valid {
			cart.Latitude = &lat.Float64
			cart.Longitude = &lng.Float64
		}

		carts = append(carts, cart)
	}

	return carts, nil
}
