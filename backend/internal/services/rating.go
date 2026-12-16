package services

import (
	"database/sql"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/streetview/backend/internal/database"
	"github.com/streetview/backend/internal/models"
)

type RatingService struct {
	db *database.DB
}

func NewRatingService(db *database.DB) *RatingService {
	return &RatingService{db: db}
}

func (s *RatingService) CreateRating(cartID, userID string, req models.CreateRatingRequest) (*models.Rating, error) {
	// Check if cart exists and is approved
	var status string
	err := s.db.QueryRow("SELECT status FROM carts WHERE id = $1", cartID).Scan(&status)
	if err == sql.ErrNoRows {
		return nil, errors.New("cart not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to verify cart: %w", err)
	}

	if status != string(models.StatusApproved) {
		return nil, errors.New("can only rate approved carts")
	}

	// Check if user already rated this cart
	var existingRatingID string
	err = s.db.QueryRow(
		"SELECT id FROM ratings WHERE cart_id = $1 AND user_id = $2",
		cartID, userID,
	).Scan(&existingRatingID)

	if err == nil {
		// Update existing rating
		query := `
			UPDATE ratings
			SET rating = $1, review_text = $2, updated_at = NOW()
			WHERE id = $3
			RETURNING id, cart_id, user_id, rating, review_text, created_at, updated_at
		`

		rating := &models.Rating{}
		err = s.db.QueryRow(query, req.Rating, req.ReviewText, existingRatingID).Scan(
			&rating.ID, &rating.CartID, &rating.UserID, &rating.Rating,
			&rating.ReviewText, &rating.CreatedAt, &rating.UpdatedAt,
		)

		if err != nil {
			return nil, fmt.Errorf("failed to update rating: %w", err)
		}

		return rating, nil
	} else if err != sql.ErrNoRows {
		return nil, fmt.Errorf("failed to check existing rating: %w", err)
	}

	// Create new rating
	ratingID := uuid.New().String()
	query := `
		INSERT INTO ratings (id, cart_id, user_id, rating, review_text)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, cart_id, user_id, rating, review_text, created_at, updated_at
	`

	rating := &models.Rating{}
	err = s.db.QueryRow(query, ratingID, cartID, userID, req.Rating, req.ReviewText).Scan(
		&rating.ID, &rating.CartID, &rating.UserID, &rating.Rating,
		&rating.ReviewText, &rating.CreatedAt, &rating.UpdatedAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to create rating: %w", err)
	}

	return rating, nil
}

func (s *RatingService) GetRatings(cartID string) ([]models.Rating, error) {
	query := `
		SELECT r.id, r.cart_id, r.user_id, r.rating, r.review_text,
		       r.created_at, r.updated_at, u.name as user_name
		FROM ratings r
		JOIN users u ON r.user_id = u.id
		WHERE r.cart_id = $1
		ORDER BY r.created_at DESC
	`

	rows, err := s.db.Query(query, cartID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch ratings: %w", err)
	}
	defer rows.Close()

	ratings := []models.Rating{}
	for rows.Next() {
		rating := models.Rating{}
		err := rows.Scan(
			&rating.ID, &rating.CartID, &rating.UserID, &rating.Rating,
			&rating.ReviewText, &rating.CreatedAt, &rating.UpdatedAt, &rating.UserName,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan rating: %w", err)
		}
		ratings = append(ratings, rating)
	}

	return ratings, nil
}

type FavoriteService struct {
	db *database.DB
}

func NewFavoriteService(db *database.DB) *FavoriteService {
	return &FavoriteService{db: db}
}

func (s *FavoriteService) AddFavorite(userID, cartID string) error {
	// Check if cart exists
	var exists bool
	err := s.db.QueryRow("SELECT EXISTS(SELECT 1 FROM carts WHERE id = $1)", cartID).Scan(&exists)
	if err != nil {
		return fmt.Errorf("failed to verify cart: %w", err)
	}
	if !exists {
		return errors.New("cart not found")
	}

	// Check if already favorited
	err = s.db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM favorites WHERE user_id = $1 AND cart_id = $2)",
		userID, cartID,
	).Scan(&exists)
	if err != nil {
		return fmt.Errorf("failed to check favorite: %w", err)
	}
	if exists {
		return nil // Already favorited
	}

	favoriteID := uuid.New().String()
	_, err = s.db.Exec(
		"INSERT INTO favorites (id, user_id, cart_id) VALUES ($1, $2, $3)",
		favoriteID, userID, cartID,
	)
	if err != nil {
		return fmt.Errorf("failed to add favorite: %w", err)
	}

	return nil
}

func (s *FavoriteService) RemoveFavorite(userID, cartID string) error {
	result, err := s.db.Exec(
		"DELETE FROM favorites WHERE user_id = $1 AND cart_id = $2",
		userID, cartID,
	)
	if err != nil {
		return fmt.Errorf("failed to remove favorite: %w", err)
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		return errors.New("favorite not found")
	}

	return nil
}

func (s *FavoriteService) GetUserFavorites(userID string) ([]models.Cart, error) {
	query := `
		SELECT c.id, c.owner_id, c.name, c.description, c.food_category,
		       c.photos, c.is_open,
		       ST_Y(c.location::geometry) as latitude,
		       ST_X(c.location::geometry) as longitude,
		       c.status, c.average_rating, c.total_ratings,
		       c.created_at, c.updated_at
		FROM carts c
		JOIN favorites f ON c.id = f.cart_id
		WHERE f.user_id = $1
		ORDER BY f.created_at DESC
	`

	rows, err := s.db.Query(query, userID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch favorites: %w", err)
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

func (s *FavoriteService) IsFavorite(userID, cartID string) (bool, error) {
	var exists bool
	err := s.db.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM favorites WHERE user_id = $1 AND cart_id = $2)",
		userID, cartID,
	).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check favorite: %w", err)
	}
	return exists, nil
}
