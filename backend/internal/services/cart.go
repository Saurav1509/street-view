package services

import (
	"database/sql"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"github.com/streetview/backend/internal/database"
	"github.com/streetview/backend/internal/models"
)

type CartService struct {
	db *database.DB
}

func NewCartService(db *database.DB) *CartService {
	return &CartService{db: db}
}

func (s *CartService) CreateCart(ownerID string, req models.CreateCartRequest) (*models.Cart, error) {
	// Check if user is cart owner
	var role string
	err := s.db.QueryRow("SELECT role FROM users WHERE id = $1", ownerID).Scan(&role)
	if err != nil {
		return nil, fmt.Errorf("failed to verify user: %w", err)
	}
	if role != string(models.RoleCartOwner) {
		return nil, errors.New("only cart owners can create carts")
	}

	// Check if user already has a cart
	var exists bool
	err = s.db.QueryRow("SELECT EXISTS(SELECT 1 FROM carts WHERE owner_id = $1)", ownerID).Scan(&exists)
	if err != nil {
		return nil, fmt.Errorf("failed to check existing cart: %w", err)
	}
	if exists {
		return nil, errors.New("user already has a cart")
	}

	// Determine initial status
	status := models.StatusPending // Default to pending
	var approvalCodeID *string

	// Check if approval code is provided and valid
	if req.ApprovalCode != nil && *req.ApprovalCode != "" {
		var codeID string
		var isUsed bool
		err = s.db.QueryRow(
			"SELECT id, is_used FROM approval_codes WHERE code = $1",
			*req.ApprovalCode,
		).Scan(&codeID, &isUsed)

		if err == sql.ErrNoRows {
			return nil, errors.New("invalid approval code")
		} else if err != nil {
			return nil, fmt.Errorf("failed to verify approval code: %w", err)
		}

		if isUsed {
			return nil, errors.New("approval code has already been used")
		}

		// Valid code - auto approve
		status = models.StatusApproved
		approvalCodeID = &codeID
	}

	cartID := uuid.New().String()
	query := `
		INSERT INTO carts (id, owner_id, name, description, food_category, photos, status)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, owner_id, name, description, food_category, photos, is_open,
		          status, average_rating, total_ratings, created_at, updated_at
	`

	cart := &models.Cart{}
	var photos pq.StringArray

	err = s.db.QueryRow(
		query, cartID, ownerID, req.Name, req.Description, req.FoodCategory,
		pq.StringArray{}, status,
	).Scan(
		&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
		&photos, &cart.IsOpen, &cart.Status, &cart.AverageRating, &cart.TotalRatings,
		&cart.CreatedAt, &cart.UpdatedAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to create cart: %w", err)
	}

	// If approval code was used, mark it as used
	if approvalCodeID != nil {
		_, err = s.db.Exec(
			"UPDATE approval_codes SET is_used = true, used_by = $1, used_at = NOW() WHERE id = $2",
			ownerID, *approvalCodeID,
		)
		if err != nil {
			// Log error but don't fail the cart creation
			fmt.Printf("Warning: failed to mark approval code as used: %v\n", err)
		}
	}

	cart.Photos = []string(photos)
	if cart.Photos == nil {
		cart.Photos = []string{}
	}

	return cart, nil
}

func (s *CartService) GetCartByOwner(ownerID string) (*models.Cart, error) {
	cart := &models.Cart{}
	var photos pq.StringArray
	var lat, lng sql.NullFloat64

	query := `
		SELECT id, owner_id, name, description, food_category, photos, is_open,
		       ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude,
		       status, average_rating, total_ratings, created_at, updated_at
		FROM carts
		WHERE owner_id = $1
	`

	err := s.db.QueryRow(query, ownerID).Scan(
		&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
		&photos, &cart.IsOpen, &lat, &lng, &cart.Status, &cart.AverageRating,
		&cart.TotalRatings, &cart.CreatedAt, &cart.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return nil, errors.New("cart not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to fetch cart: %w", err)
	}

	cart.Photos = []string(photos)
	if cart.Photos == nil {
		cart.Photos = []string{}
	}

	if lat.Valid && lng.Valid {
		cart.Latitude = &lat.Float64
		cart.Longitude = &lng.Float64
	}

	return cart, nil
}

func (s *CartService) GetCartByID(cartID string) (*models.Cart, error) {
	cart := &models.Cart{}
	var photos pq.StringArray
	var lat, lng sql.NullFloat64

	query := `
		SELECT id, owner_id, name, description, food_category, photos, is_open,
		       ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude,
		       status, average_rating, total_ratings, created_at, updated_at
		FROM carts
		WHERE id = $1
	`

	err := s.db.QueryRow(query, cartID).Scan(
		&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
		&photos, &cart.IsOpen, &lat, &lng, &cart.Status, &cart.AverageRating,
		&cart.TotalRatings, &cart.CreatedAt, &cart.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return nil, errors.New("cart not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to fetch cart: %w", err)
	}

	cart.Photos = []string(photos)
	if cart.Photos == nil {
		cart.Photos = []string{}
	}

	if lat.Valid && lng.Valid {
		cart.Latitude = &lat.Float64
		cart.Longitude = &lng.Float64
	}

	return cart, nil
}

func (s *CartService) UpdateCart(cartID, ownerID string, req models.UpdateCartRequest) (*models.Cart, error) {
	// Verify ownership
	var actualOwnerID string
	err := s.db.QueryRow("SELECT owner_id FROM carts WHERE id = $1", cartID).Scan(&actualOwnerID)
	if err == sql.ErrNoRows {
		return nil, errors.New("cart not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to verify cart ownership: %w", err)
	}

	if actualOwnerID != ownerID {
		return nil, errors.New("unauthorized to update this cart")
	}

	// Build dynamic update query
	query := "UPDATE carts SET updated_at = NOW()"
	args := []interface{}{cartID}
	argCount := 1

	if req.Name != nil {
		argCount++
		query += fmt.Sprintf(", name = $%d", argCount)
		args = append(args, *req.Name)
	}
	if req.Description != nil {
		argCount++
		query += fmt.Sprintf(", description = $%d", argCount)
		args = append(args, *req.Description)
	}
	if req.FoodCategory != nil {
		argCount++
		query += fmt.Sprintf(", food_category = $%d", argCount)
		args = append(args, *req.FoodCategory)
	}

	query += " WHERE id = $1"

	_, err = s.db.Exec(query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to update cart: %w", err)
	}

	return s.GetCartByID(cartID)
}

func (s *CartService) UpdateCartLocation(cartID, ownerID string, req models.UpdateCartLocationRequest) error {
	// Verify ownership
	var actualOwnerID string
	err := s.db.QueryRow("SELECT owner_id FROM carts WHERE id = $1", cartID).Scan(&actualOwnerID)
	if err == sql.ErrNoRows {
		return errors.New("cart not found")
	} else if err != nil {
		return fmt.Errorf("failed to verify cart ownership: %w", err)
	}

	if actualOwnerID != ownerID {
		return errors.New("unauthorized to update this cart")
	}

	query := `
		UPDATE carts
		SET location = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
		    updated_at = NOW()
		WHERE id = $3
	`

	_, err = s.db.Exec(query, req.Longitude, req.Latitude, cartID)
	if err != nil {
		return fmt.Errorf("failed to update cart location: %w", err)
	}

	return nil
}

func (s *CartService) ToggleCartStatus(cartID, ownerID string, isOpen bool) error {
	// Verify ownership and approval status
	var actualOwnerID string
	var status string
	err := s.db.QueryRow("SELECT owner_id, status FROM carts WHERE id = $1", cartID).Scan(&actualOwnerID, &status)
	if err == sql.ErrNoRows {
		return errors.New("cart not found")
	} else if err != nil {
		return fmt.Errorf("failed to verify cart: %w", err)
	}

	if actualOwnerID != ownerID {
		return errors.New("unauthorized to update this cart")
	}

	if status != string(models.StatusApproved) {
		return errors.New("cart must be approved before it can be opened")
	}

	query := "UPDATE carts SET is_open = $1, updated_at = NOW() WHERE id = $2"
	_, err = s.db.Exec(query, isOpen, cartID)
	if err != nil {
		return fmt.Errorf("failed to toggle cart status: %w", err)
	}

	return nil
}

func (s *CartService) SearchCarts(req models.SearchCartsRequest) ([]models.Cart, error) {
	radius := 5000.0 // Default 5km for map view
	if req.Radius != nil {
		radius = *req.Radius
	}

	query := `
		SELECT id, owner_id, name, description, food_category, photos, is_open,
		       ST_Y(location::geometry) as latitude, ST_X(location::geometry) as longitude,
		       status, average_rating, total_ratings,
		       ST_Distance(
		           location,
		           ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
		       ) as distance,
		       created_at, updated_at
		FROM carts
		WHERE is_open = true
		  AND status = $3
		  AND location IS NOT NULL
		  AND ST_DWithin(
		      location,
		      ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
		      $4
		  )
	`

	args := []interface{}{req.Longitude, req.Latitude, models.StatusApproved, radius}

	if req.FoodCategory != nil {
		query += " AND food_category = $5"
		args = append(args, *req.FoodCategory)
	}

	query += " ORDER BY distance"

	rows, err := s.db.Query(query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to search carts: %w", err)
	}
	defer rows.Close()

	carts := []models.Cart{}
	for rows.Next() {
		cart := models.Cart{}
		var photos pq.StringArray
		var lat, lng sql.NullFloat64
		var distance float64

		err := rows.Scan(
			&cart.ID, &cart.OwnerID, &cart.Name, &cart.Description, &cart.FoodCategory,
			&photos, &cart.IsOpen, &lat, &lng, &cart.Status, &cart.AverageRating,
			&cart.TotalRatings, &distance, &cart.CreatedAt, &cart.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan cart: %w", err)
		}

		cart.Photos = []string(photos)
		if cart.Photos == nil {
			cart.Photos = []string{}
		}

		if lat.Valid && lng.Valid {
			cart.Latitude = &lat.Float64
			cart.Longitude = &lng.Float64
		}

		cart.Distance = &distance
		carts = append(carts, cart)
	}

	return carts, nil
}
