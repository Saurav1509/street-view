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

type AuthService struct {
	db        *database.DB
	jwtSecret string
}

func NewAuthService(db *database.DB, jwtSecret string) *AuthService {
	return &AuthService{db: db, jwtSecret: jwtSecret}
}

func (s *AuthService) Register(req models.RegisterRequest) (*models.User, error) {
	// Check if user already exists
	var exists bool
	err := s.db.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)", req.Email).Scan(&exists)
	if err != nil {
		return nil, fmt.Errorf("failed to check user existence: %w", err)
	}
	if exists {
		return nil, errors.New("user with this email already exists")
	}

	// If registering as cart owner, handle approval code or set pending status

	var approvalCodeID *string

	if req.Role == models.RoleCartOwner {
		if req.ApprovalCode != nil && *req.ApprovalCode != "" {
			// Verify approval code
			var codeID string
			var isUsed bool
			err := s.db.QueryRow(
				"SELECT id, is_used FROM approval_codes WHERE code = $1",
				*req.ApprovalCode,
			).Scan(&codeID, &isUsed)

			if err == sql.ErrNoRows {
				return nil, errors.New("invalid approval code")
			} else if err != nil {
				return nil, fmt.Errorf("failed to verify approval code: %w", err)
			}

			if isUsed {
				return nil, errors.New("approval code already used")
			}

			approvalCodeID = &codeID
		}
	}

	// Hash password
	passwordHash, err := utils.HashPassword(req.Password)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	// Create user
	userID := uuid.New().String()
	query := `
		INSERT INTO users (id, email, password_hash, name, role)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, email, name, role, is_verified, created_at, updated_at
	`

	user := &models.User{}
	err = s.db.QueryRow(query, userID, req.Email, passwordHash, req.Name, req.Role).Scan(
		&user.ID, &user.Email, &user.Name, &user.Role, &user.IsVerified,
		&user.CreatedAt, &user.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create user: %w", err)
	}

	// If cart owner with approval code, mark code as used and create approved cart
	if req.Role == models.RoleCartOwner && approvalCodeID != nil {
		// Mark approval code as used
		_, err = s.db.Exec(
			"UPDATE approval_codes SET is_used = true, used_by = $1, used_at = NOW() WHERE id = $2",
			userID, *approvalCodeID,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to mark approval code as used: %w", err)
		}
	}

	return user, nil
}

func (s *AuthService) Login(req models.LoginRequest) (*models.LoginResponse, error) {
	var user models.User
	var passwordHash string

	query := `
		SELECT id, email, password_hash, name, role, avatar_url, is_verified, created_at, updated_at
		FROM users
		WHERE email = $1
	`

	err := s.db.QueryRow(query, req.Email).Scan(
		&user.ID, &user.Email, &passwordHash, &user.Name, &user.Role,
		&user.AvatarURL, &user.IsVerified, &user.CreatedAt, &user.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return nil, errors.New("invalid email or password")
	} else if err != nil {
		return nil, fmt.Errorf("failed to fetch user: %w", err)
	}

	// Check password
	if !utils.CheckPasswordHash(req.Password, passwordHash) {
		return nil, errors.New("invalid email or password")
	}

	// Generate JWT
	token, err := utils.GenerateJWT(user.ID, user.Email, string(user.Role), s.jwtSecret)
	if err != nil {
		return nil, fmt.Errorf("failed to generate token: %w", err)
	}

	return &models.LoginResponse{
		Token: token,
		User:  user,
	}, nil
}

func (s *AuthService) GetUserByID(userID string) (*models.User, error) {
	var user models.User

	query := `
		SELECT id, email, name, role, avatar_url, is_verified, created_at, updated_at
		FROM users
		WHERE id = $1
	`

	err := s.db.QueryRow(query, userID).Scan(
		&user.ID, &user.Email, &user.Name, &user.Role,
		&user.AvatarURL, &user.IsVerified, &user.CreatedAt, &user.UpdatedAt,
	)

	if err == sql.ErrNoRows {
		return nil, errors.New("user not found")
	} else if err != nil {
		return nil, fmt.Errorf("failed to fetch user: %w", err)
	}

	return &user, nil
}

func (s *AuthService) CreateSuperAdmin(email, password, name string) error {
	// Check if admin already exists
	var exists bool
	err := s.db.QueryRow("SELECT EXISTS(SELECT 1 FROM users WHERE email = $1)", email).Scan(&exists)
	if err != nil {
		return fmt.Errorf("failed to check admin existence: %w", err)
	}
	if exists {
		return nil // Admin already exists, skip
	}

	passwordHash, err := utils.HashPassword(password)
	if err != nil {
		return fmt.Errorf("failed to hash password: %w", err)
	}

	userID := uuid.New().String()
	query := `
		INSERT INTO users (id, email, password_hash, name, role, is_verified)
		VALUES ($1, $2, $3, $4, $5, true)
	`

	_, err = s.db.Exec(query, userID, email, passwordHash, name, models.RoleAdmin)
	if err != nil {
		return fmt.Errorf("failed to create super admin: %w", err)
	}

	return nil
}
