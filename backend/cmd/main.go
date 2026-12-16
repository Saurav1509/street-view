package main

import (
	"log"

	"github.com/gin-gonic/gin"
	"github.com/streetview/backend/internal/config"
	"github.com/streetview/backend/internal/database"
	"github.com/streetview/backend/internal/handlers"
	"github.com/streetview/backend/internal/middleware"
	"github.com/streetview/backend/internal/models"
	"github.com/streetview/backend/internal/services"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Set Gin mode
	gin.SetMode(cfg.Server.GinMode)

	// Connect to database
	db, err := database.Connect(&cfg.Database)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize services
	authService := services.NewAuthService(db, cfg.JWT.Secret)
	cartService := services.NewCartService(db)
	menuService := services.NewMenuService(db)
	ratingService := services.NewRatingService(db)
	favoriteService := services.NewFavoriteService(db)
	adminService := services.NewAdminService(db)

	// Create super admin if it doesn't exist
	if err := authService.CreateSuperAdmin(cfg.Admin.Email, cfg.Admin.Password, "Super Admin"); err != nil {
		log.Printf("Warning: Failed to create super admin: %v", err)
	} else {
		log.Println("Super admin initialized")
	}

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(authService)
	cartHandler := handlers.NewCartHandler(cartService, menuService)
	menuHandler := handlers.NewMenuHandler(menuService)
	ratingHandler := handlers.NewRatingHandler(ratingService)
	favoriteHandler := handlers.NewFavoriteHandler(favoriteService)
	adminHandler := handlers.NewAdminHandler(adminService)

	// Initialize middleware
	authMiddleware := middleware.NewAuthMiddleware(cfg.JWT.Secret)

	// Setup router
	router := gin.Default()
	router.Use(middleware.CORS())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// API routes
	api := router.Group("/api/v1")

	// Auth routes (public)
	auth := api.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
		auth.GET("/profile", authMiddleware.RequireAuth(), authHandler.GetProfile)
	}

	// Cart routes
	carts := api.Group("/carts")
	{
		// Public cart routes
		carts.POST("/search", cartHandler.SearchCarts)

		// Protected cart routes (cart owners only)
		carts.POST("", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), cartHandler.CreateCart)
		carts.GET("/my/cart", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), cartHandler.GetMyCart)

		// Routes with :id parameter - must come after static routes
		carts.GET("/:id", cartHandler.GetCartByID)
		carts.PUT("/:id", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), cartHandler.UpdateCart)
		carts.PUT("/:id/location", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), cartHandler.UpdateLocation)
		carts.PUT("/:id/status", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), cartHandler.ToggleStatus)

		// Menu routes - nested under :id
		carts.GET("/:id/menu", cartHandler.GetMenu)
		carts.POST("/:id/menu", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), menuHandler.CreateMenuItem)
		carts.PUT("/:id/menu/:item_id", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), menuHandler.UpdateMenuItem)
		carts.DELETE("/:id/menu/:item_id", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleCartOwner), menuHandler.DeleteMenuItem)

		// Rating routes - nested under :id
		carts.GET("/:id/ratings", ratingHandler.GetRatings)
		carts.POST("/:id/ratings", authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleConsumer), ratingHandler.CreateRating)
	}

	// Favorite routes (consumers only)
	favorites := api.Group("/favorites")
	favorites.Use(authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleConsumer))
	{
		favorites.GET("", favoriteHandler.GetFavorites)
		favorites.POST("/:id", favoriteHandler.AddFavorite)
		favorites.DELETE("/:id", favoriteHandler.RemoveFavorite)
		favorites.GET("/:id/check", favoriteHandler.CheckFavorite)
	}

	// Admin routes
	admin := api.Group("/admin")
	admin.Use(authMiddleware.RequireAuth(), authMiddleware.RequireRole(models.RoleAdmin))
	{
		admin.GET("/carts/pending", adminHandler.GetPendingCarts)
		admin.GET("/carts", adminHandler.GetAllCarts)
		admin.PUT("/carts/:id/approve", adminHandler.ApproveCart)
		admin.POST("/approval-codes", adminHandler.GenerateApprovalCodes)
		admin.GET("/approval-codes", adminHandler.GetApprovalCodes)
	}

	// Start server
	log.Printf("Server starting on port %s", cfg.Server.Port)
	if err := router.Run(":" + cfg.Server.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
