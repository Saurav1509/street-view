package models

import (
	"time"
)

type UserRole string

const (
	RoleConsumer  UserRole = "consumer"
	RoleCartOwner UserRole = "cart_owner"
	RoleAdmin     UserRole = "admin"
)

type CartStatus string

const (
	StatusPending  CartStatus = "pending"
	StatusApproved CartStatus = "approved"
	StatusRejected CartStatus = "rejected"
)

type FoodCategory string

const (
	CategoryIndian       FoodCategory = "indian"
	CategoryChinese      FoodCategory = "chinese"
	CategoryFastFood     FoodCategory = "fast_food"
	CategoryBeverages    FoodCategory = "beverages"
	CategoryDesserts     FoodCategory = "desserts"
	CategoryStreetSnacks FoodCategory = "street_snacks"
	CategoryHealthy      FoodCategory = "healthy"
	CategoryOther        FoodCategory = "other"
)

type User struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	Name         string    `json:"name"`
	Role         UserRole  `json:"role"`
	AvatarURL    *string   `json:"avatar_url,omitempty"`
	IsVerified   bool      `json:"is_verified"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Cart struct {
	ID            string       `json:"id"`
	OwnerID       string       `json:"owner_id"`
	Name          string       `json:"name"`
	Description   *string      `json:"description,omitempty"`
	FoodCategory  FoodCategory `json:"food_category"`
	Photos        []string     `json:"photos"`
	IsOpen        bool         `json:"is_open"`
	Latitude      *float64     `json:"latitude,omitempty"`
	Longitude     *float64     `json:"longitude,omitempty"`
	Status        CartStatus   `json:"status"`
	AverageRating float64      `json:"average_rating"`
	TotalRatings  int          `json:"total_ratings"`
	Distance      *float64     `json:"distance,omitempty"` // Distance in meters
	CreatedAt     time.Time    `json:"created_at"`
	UpdatedAt     time.Time    `json:"updated_at"`
}

type MenuItem struct {
	ID           string    `json:"id"`
	CartID       string    `json:"cart_id"`
	Name         string    `json:"name"`
	Description  *string   `json:"description,omitempty"`
	Price        float64   `json:"price"`
	PhotoURL     *string   `json:"photo_url,omitempty"`
	IsAvailable  bool      `json:"is_available"`
	DisplayOrder int       `json:"display_order"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Rating struct {
	ID         string    `json:"id"`
	CartID     string    `json:"cart_id"`
	UserID     string    `json:"user_id"`
	Rating     int       `json:"rating"`
	ReviewText *string   `json:"review_text,omitempty"`
	UserName   *string   `json:"user_name,omitempty"` // Joined from users table
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type Favorite struct {
	ID        string    `json:"id"`
	UserID    string    `json:"user_id"`
	CartID    string    `json:"cart_id"`
	CreatedAt time.Time `json:"created_at"`
}

type ApprovalCode struct {
	ID        string     `json:"id"`
	Code      string     `json:"code"`
	IsUsed    bool       `json:"is_used"`
	UsedBy    *string    `json:"used_by,omitempty"`
	CreatedBy string     `json:"created_by"`
	CreatedAt time.Time  `json:"created_at"`
	UsedAt    *time.Time `json:"used_at,omitempty"`
}

type NotificationPreference struct {
	UserID            string    `json:"user_id"`
	FavoriteCartOpens bool      `json:"favorite_cart_opens"`
	NearbyCartOpens   bool      `json:"nearby_cart_opens"`
	CreatedAt         time.Time `json:"created_at"`
	UpdatedAt         time.Time `json:"updated_at"`
}

// Request/Response DTOs
type RegisterRequest struct {
	Email        string   `json:"email" binding:"required,email"`
	Password     string   `json:"password" binding:"required,min=6"`
	Name         string   `json:"name" binding:"required"`
	Role         UserRole `json:"role" binding:"required"`
	ApprovalCode *string  `json:"approval_code,omitempty"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

type CreateCartRequest struct {
	Name         string       `json:"name" binding:"required"`
	Description  *string      `json:"description"`
	FoodCategory FoodCategory `json:"food_category" binding:"required"`
	ApprovalCode *string      `json:"approval_code"`
}

type UpdateCartRequest struct {
	Name         *string       `json:"name"`
	Description  *string       `json:"description"`
	FoodCategory *FoodCategory `json:"food_category"`
}

type UpdateCartLocationRequest struct {
	Latitude  float64 `json:"latitude" binding:"required"`
	Longitude float64 `json:"longitude" binding:"required"`
}

type ToggleCartStatusRequest struct {
	IsOpen bool `json:"is_open"`
}

type SearchCartsRequest struct {
	Latitude     float64       `json:"latitude" binding:"required"`
	Longitude    float64       `json:"longitude" binding:"required"`
	Radius       *float64      `json:"radius"` // In meters, default 5000 (5km)
	FoodCategory *FoodCategory `json:"food_category"`
}

type CreateMenuItemRequest struct {
	Name         string  `json:"name" binding:"required"`
	Description  *string `json:"description"`
	Price        float64 `json:"price" binding:"required,min=0"`
	DisplayOrder *int    `json:"display_order"`
}

type UpdateMenuItemRequest struct {
	Name         *string  `json:"name"`
	Description  *string  `json:"description"`
	Price        *float64 `json:"price" binding:"omitempty,min=0"`
	IsAvailable  *bool    `json:"is_available"`
	DisplayOrder *int     `json:"display_order"`
}

type CreateRatingRequest struct {
	Rating     int     `json:"rating" binding:"required,min=1,max=5"`
	ReviewText *string `json:"review_text"`
}

type ApproveCartRequest struct {
	Status CartStatus `json:"status" binding:"required"`
}

type GenerateApprovalCodeRequest struct {
	Count int `json:"count" binding:"required,min=1,max=100"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

type SuccessResponse struct {
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}
