# Street View - Backend API

A Go-based REST API for the Street View platform that connects street food cart owners with consumers.

## Features

- **User Management**: Registration and authentication for consumers, cart owners, and admins
- **Cart Management**: Create, update, and manage street food carts
- **Location Services**: PostGIS-powered geospatial queries for finding nearby carts
- **Menu Management**: Add, update, and manage menu items
- **Ratings & Reviews**: Consumer ratings for carts
- **Favorites**: Save favorite carts
- **Admin Panel**: Approval workflow for cart owners and approval code generation

## Tech Stack

- **Language**: Go 1.22
- **Framework**: Gin
- **Database**: PostgreSQL + PostGIS
- **Authentication**: JWT

## Getting Started

### Prerequisites

- Go 1.22 or higher
- Docker & Docker Compose
- Make (optional)

### Installation

1. **Clone the repository**
```bash
cd street-view/backend
```

2. **Copy environment file**
```bash
cp .env.example .env
```

3. **Start PostgreSQL with PostGIS**
```bash
cd ../
docker-compose up -d
```

4. **Install Go dependencies**
```bash
cd backend
go mod download
```

5. **Run the application**
```bash
go run cmd/main.go
```

The API will be available at `http://localhost:8015`

## Database Setup

The database is automatically initialized with the schema when you start the Docker container. The init script is located at `backend/migrations/init.sql`.

### Default Super Admin

- **Email**: admin@streetview.com
- **Password**: admin123

⚠️ **Important**: Change these credentials in production!

## API Documentation

### Base URL
```
http://localhost:8015/api/v1
```

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### API Endpoints

#### Auth Routes
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/profile` - Get user profile (Protected)

#### Cart Routes
- `POST /api/v1/carts` - Create cart (Cart Owner only)
- `GET /api/v1/carts/my/cart` - Get my cart (Cart Owner only)
- `GET /api/v1/carts/:id` - Get cart by ID (Public)
- `PUT /api/v1/carts/:id` - Update cart (Cart Owner only)
- `PUT /api/v1/carts/:id/location` - Update location (Cart Owner only)
- `PUT /api/v1/carts/:id/status` - Toggle open/closed (Cart Owner only)
- `POST /api/v1/carts/search` - Search nearby carts (Public)
- `GET /api/v1/carts/:id/menu` - Get cart menu (Public)

#### Menu Routes (Cart Owner only)
- `POST /api/v1/carts/:cart_id/menu` - Add menu item
- `PUT /api/v1/carts/:cart_id/menu/:item_id` - Update menu item
- `DELETE /api/v1/carts/:cart_id/menu/:item_id` - Delete menu item

#### Rating Routes
- `GET /api/v1/carts/:cart_id/ratings` - Get ratings (Public)
- `POST /api/v1/carts/:cart_id/ratings` - Add rating (Consumer only)

#### Favorite Routes (Consumer only)
- `GET /api/v1/favorites` - Get my favorites
- `POST /api/v1/favorites/:cart_id` - Add to favorites
- `DELETE /api/v1/favorites/:cart_id` - Remove from favorites
- `GET /api/v1/favorites/:cart_id/check` - Check if favorited

#### Admin Routes (Admin only)
- `GET /api/v1/admin/carts/pending` - Get pending carts
- `GET /api/v1/admin/carts` - Get all carts
- `PUT /api/v1/admin/carts/:cart_id/approve` - Approve/reject cart
- `POST /api/v1/admin/approval-codes` - Generate approval codes
- `GET /api/v1/admin/approval-codes` - List approval codes

## User Roles

1. **Consumer**: Can search carts, rate them, and manage favorites
2. **Cart Owner**: Can create and manage their cart, menu items, and location
3. **Admin**: Can approve carts and generate approval codes

## Cart Owner Approval

Cart owners need approval before their cart can be opened:

1. **Manual Approval**: Register and wait for admin approval
2. **Approval Code**: Use a pre-generated code during registration for instant approval

## Example API Calls

### Register as Consumer
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "consumer@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "consumer"
  }'
```

### Register as Cart Owner (with approval code)
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@example.com",
    "password": "password123",
    "name": "Jane Smith",
    "role": "cart_owner",
    "approval_code": "abc12345"
  }'
```

### Login
```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "consumer@example.com",
    "password": "password123"
  }'
```

### Search Nearby Carts
```bash
curl -X POST http://localhost:8015/api/v1/carts/search \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "radius": 5000
  }'
```

### Create Cart (Cart Owner)
```bash
curl -X POST http://localhost:8015/api/v1/carts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "name": "Tasty Street Food",
    "description": "Authentic Indian street food",
    "food_category": "indian"
  }'
```

### Update Cart Location
```bash
curl -X PUT http://localhost:8015/api/v1/carts/<cart_id>/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090
  }'
```

### Toggle Cart Status (Open/Close)
```bash
curl -X PUT http://localhost:8015/api/v1/carts/<cart_id>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "is_open": true
  }'
```

### Admin: Generate Approval Codes
```bash
curl -X POST http://localhost:8015/api/v1/admin/approval-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{
    "count": 10
  }'
```

### Admin: Approve Cart
```bash
curl -X PUT http://localhost:8015/api/v1/admin/carts/<cart_id>/approve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin_token>" \
  -d '{
    "status": "approved"
  }'
```

## Project Structure

```
backend/
├── cmd/
│   └── main.go                 # Application entry point
├── internal/
│   ├── config/                 # Configuration management
│   ├── database/               # Database connection
│   ├── handlers/               # HTTP request handlers
│   ├── middleware/             # HTTP middleware
│   ├── models/                 # Data models & DTOs
│   ├── services/               # Business logic
│   └── utils/                  # Utility functions
├── migrations/
│   └── init.sql               # Database schema
├── .env                       # Environment variables
├── .env.example              # Environment template
├── go.mod                    # Go dependencies
└── README.md                 # This file
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DB_HOST | PostgreSQL host | localhost |
| DB_PORT | PostgreSQL port | 5432 |
| DB_USER | Database user | streetview |
| DB_PASSWORD | Database password | streetview123 |
| DB_NAME | Database name | streetview_db |
| JWT_SECRET | JWT signing secret | (change in production) |
| SERVER_PORT | API server port | 8015 |
| SUPER_ADMIN_EMAIL | Admin email | admin@streetview.com |
| SUPER_ADMIN_PASSWORD | Admin password | admin123 |

## Development

### Run with auto-reload
```bash
# Install air for hot reload
go install github.com/cosmtrek/air@latest

# Run with air
air
```

### Run tests
```bash
go test ./...
```

### Build for production
```bash
go build -o streetview-api cmd/main.go
./streetview-api
```

## Database Schema

### Tables
- `users` - User accounts
- `carts` - Street food cart details
- `menu_items` - Cart menu items
- `ratings` - User ratings for carts
- `favorites` - User favorite carts
- `approval_codes` - Cart owner approval codes
- `notification_preferences` - User notification settings

### PostGIS
The `carts` table uses PostGIS `GEOGRAPHY(POINT)` type for location storage, enabling efficient geospatial queries within specified radii.

## Search Radii

- **Map View**: 5km radius (shows on map)
- **List View**: 12km radius (shows in list)

These can be customized via the `radius` parameter in the search request.

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens expire after 7 days
- CORS is enabled for all origins (configure for production)
- SQL injection protected via prepared statements
- Role-based access control on all protected routes

## Next Steps

1. ✅ Backend API complete
2. 🔜 React Native mobile app
3. 🔜 File upload for images (S3 integration)
4. 🔜 Push notifications (FCM)
5. 🔜 WebSocket for real-time location updates
6. 🔜 Testing suite

## Contributing

This is a POC/v0 project. Future enhancements and contributions welcome!

## License

MIT
