package services

import (
	"database/sql"
	"errors"
	"fmt"

	"github.com/google/uuid"
	"github.com/streetview/backend/internal/database"
	"github.com/streetview/backend/internal/models"
)

type MenuService struct {
	db *database.DB
}

func NewMenuService(db *database.DB) *MenuService {
	return &MenuService{db: db}
}

func (s *MenuService) CreateMenuItem(cartID, ownerID string, req models.CreateMenuItemRequest) (*models.MenuItem, error) {
	// Verify cart ownership
	var actualOwnerID string
	err := s.db.QueryRow("SELECT owner_id FROM carts WHERE id = $1", cartID).Scan(&actualOwnerID)
	if err == sql.ErrNoRows {
		return nil, errors.New("cart not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to verify cart ownership: %w", err)
	}

	if actualOwnerID != ownerID {
		return nil, errors.New("unauthorized to add items to this cart")
	}

	displayOrder := 0
	if req.DisplayOrder != nil {
		displayOrder = *req.DisplayOrder
	}

	itemID := uuid.New().String()
	query := `
		INSERT INTO menu_items (id, cart_id, name, description, price, display_order)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, cart_id, name, description, price, photo_url, is_available,
		          display_order, created_at, updated_at
	`

	item := &models.MenuItem{}
	err = s.db.QueryRow(query, itemID, cartID, req.Name, req.Description, req.Price, displayOrder).Scan(
		&item.ID, &item.CartID, &item.Name, &item.Description, &item.Price,
		&item.PhotoURL, &item.IsAvailable, &item.DisplayOrder, &item.CreatedAt, &item.UpdatedAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to create menu item: %w", err)
	}

	return item, nil
}

func (s *MenuService) GetMenuItems(cartID string) ([]models.MenuItem, error) {
	query := `
		SELECT id, cart_id, name, description, price, photo_url, is_available,
		       display_order, created_at, updated_at
		FROM menu_items
		WHERE cart_id = $1
		ORDER BY display_order, name
	`

	rows, err := s.db.Query(query, cartID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch menu items: %w", err)
	}
	defer rows.Close()

	items := []models.MenuItem{}
	for rows.Next() {
		item := models.MenuItem{}
		err := rows.Scan(
			&item.ID, &item.CartID, &item.Name, &item.Description, &item.Price,
			&item.PhotoURL, &item.IsAvailable, &item.DisplayOrder, &item.CreatedAt, &item.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan menu item: %w", err)
		}
		items = append(items, item)
	}

	return items, nil
}

func (s *MenuService) UpdateMenuItem(itemID, ownerID string, req models.UpdateMenuItemRequest) (*models.MenuItem, error) {
	// Verify ownership through cart
	var cartOwnerID string
	err := s.db.QueryRow(`
		SELECT c.owner_id
		FROM menu_items m
		JOIN carts c ON m.cart_id = c.id
		WHERE m.id = $1
	`, itemID).Scan(&cartOwnerID)

	if err == sql.ErrNoRows {
		return nil, errors.New("menu item not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to verify ownership: %w", err)
	}

	if cartOwnerID != ownerID {
		return nil, errors.New("unauthorized to update this menu item")
	}

	// Build dynamic update query
	query := "UPDATE menu_items SET updated_at = NOW()"
	args := []interface{}{itemID}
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
	if req.Price != nil {
		argCount++
		query += fmt.Sprintf(", price = $%d", argCount)
		args = append(args, *req.Price)
	}
	if req.IsAvailable != nil {
		argCount++
		query += fmt.Sprintf(", is_available = $%d", argCount)
		args = append(args, *req.IsAvailable)
	}
	if req.DisplayOrder != nil {
		argCount++
		query += fmt.Sprintf(", display_order = $%d", argCount)
		args = append(args, *req.DisplayOrder)
	}

	query += " WHERE id = $1"

	_, err = s.db.Exec(query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to update menu item: %w", err)
	}

	// Fetch updated item
	item := &models.MenuItem{}
	selectQuery := `
		SELECT id, cart_id, name, description, price, photo_url, is_available,
		       display_order, created_at, updated_at
		FROM menu_items
		WHERE id = $1
	`

	err = s.db.QueryRow(selectQuery, itemID).Scan(
		&item.ID, &item.CartID, &item.Name, &item.Description, &item.Price,
		&item.PhotoURL, &item.IsAvailable, &item.DisplayOrder, &item.CreatedAt, &item.UpdatedAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to fetch updated menu item: %w", err)
	}

	return item, nil
}

func (s *MenuService) DeleteMenuItem(itemID, ownerID string) error {
	// Verify ownership through cart
	var cartOwnerID string
	err := s.db.QueryRow(`
		SELECT c.owner_id
		FROM menu_items m
		JOIN carts c ON m.cart_id = c.id
		WHERE m.id = $1
	`, itemID).Scan(&cartOwnerID)

	if err == sql.ErrNoRows {
		return errors.New("menu item not found")
	} else if err != nil {
		return fmt.Errorf("failed to verify ownership: %w", err)
	}

	if cartOwnerID != ownerID {
		return errors.New("unauthorized to delete this menu item")
	}

	_, err = s.db.Exec("DELETE FROM menu_items WHERE id = $1", itemID)
	if err != nil {
		return fmt.Errorf("failed to delete menu item: %w", err)
	}

	return nil
}
