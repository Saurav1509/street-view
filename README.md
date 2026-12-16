# Street View Platform

A mobile-first platform connecting street food cart owners with consumers, helping people discover their favorite street food before heading out.

## 🎯 Project Overview

### Problem Statement
Consumers want to know if their favorite street food cart is open and where it's located before they leave home. Cart owners want an easy way to let customers know they're open for business.

### Solution
A mobile platform with:
- **Cart Owners**: Can mark themselves open/closed, set location, manage menus
- **Consumers**: Can discover nearby open carts, view menus, rate carts, save favorites
- **Admin**: Approve new cart owners and manage the platform

## 📱 Features

### Phase 1 (Current - v0/POC)
- ✅ User authentication (email/password)
- ✅ Three user roles: Consumer, Cart Owner, Admin
- ✅ Cart owner approval workflow with instant approval codes
- ✅ Cart management with location updates
- ✅ Menu item management
- ✅ Geospatial search (5km map view, 12km list view)
- ✅ Ratings system (1-5 stars)
- ✅ Favorites functionality
- ✅ Manual location check-in (battery-efficient)

### Phase 2 (Planned)
- React Native mobile app (iOS + Android)
- Image uploads for carts and menu items
- Push notifications for favorite carts
- Enhanced search filters
- Cart owner analytics

### Phase 3 (Future)
- Google OAuth / Phone OTP
- In-app chat
- Pre-ordering & payments
- Web admin dashboard
- Social features

## 🏗️ Architecture

```
street-view/
├── backend/              # Go + Gin REST API
│   ├── cmd/             # Application entry point
│   ├── internal/        # Internal packages
│   │   ├── config/     # Configuration
│   │   ├── database/   # DB connection
│   │   ├── handlers/   # HTTP handlers
│   │   ├── middleware/ # Auth & CORS
│   │   ├── models/     # Data models
│   │   ├── services/   # Business logic
│   │   └── utils/      # Utilities
│   ├── migrations/     # Database schema
│   └── README.md
├── mobile/              # React Native app (Coming soon)
└── docker-compose.yml   # PostgreSQL + PostGIS
```

## 🚀 Quick Start

### Prerequisites
- **Go 1.22+**: [Download](https://golang.org/dl/)
- **PostgreSQL 15+ with PostGIS**: 
  - Option 1: Docker Desktop (recommended)
  - Option 2: Local PostgreSQL installation with PostGIS extension
- **Git**: For version control

### Setup Instructions

#### 1. Database Setup

**Option A: Using Docker (Recommended)**
```bash
# Start Docker Desktop, then:
docker-compose up -d

# Verify it's running
docker ps
```

**Option B: Local PostgreSQL**
```bash
# Install PostgreSQL and PostGIS extension
# Then create database:
createdb streetview_db
psql streetview_db -c "CREATE EXTENSION postgis;"
psql streetview_db < backend/migrations/init.sql
```

#### 2. Backend Setup
```bash
cd backend

# Install dependencies
go mod download

# Copy environment file
cp .env.example .env

# Run the server
go run cmd/main.go
```

The API should now be running at `http://localhost:8015`

#### 3. Verify Installation
```bash
# Health check
curl http://localhost:8015/health

# Should return: {"status":"ok"}
```

## 🔐 Default Credentials

**Super Admin**
- Email: `admin@streetview.com`
- Password: `admin123`

⚠️ **Change these in production!**

## 📖 API Documentation

See [backend/README.md](backend/README.md) for detailed API documentation.

### Quick Examples

**1. Register as Consumer**
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "consumer"
  }'
```

**2. Login**
```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**3. Search Nearby Carts**
```bash
curl -X POST http://localhost:8015/api/v1/carts/search \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "radius": 5000
  }'
```

## 🛠️ Tech Stack

### Backend
- **Language**: Go 1.22
- **Framework**: Gin (HTTP router)
- **Database**: PostgreSQL 15 + PostGIS
- **Authentication**: JWT
- **ORM**: Native SQL with database/sql

### Mobile (Coming Soon)
- **Framework**: React Native
- **State Management**: Redux Toolkit / Zustand
- **Maps**: React Native Maps
- **Navigation**: React Navigation

## 📊 Database Schema

### Key Tables
- `users` - User accounts (consumers, cart owners, admins)
- `carts` - Street food cart details with geospatial location
- `menu_items` - Cart menu items
- `ratings` - User ratings and reviews
- `favorites` - User favorite carts
- `approval_codes` - Pre-generated codes for instant cart owner approval

### Geospatial Features
Uses PostGIS `GEOGRAPHY(POINT)` type for efficient location-based queries:
- Find carts within radius
- Calculate distances
- Sort by proximity

## 🎭 User Roles

### Consumer
- Search and discover nearby carts
- View cart details and menus
- Rate carts (1-5 stars)
- Save favorite carts
- Get notifications when favorites open

### Cart Owner
- Create cart profile
- Update location (manual check-in)
- Toggle open/closed status
- Manage menu items
- View ratings
- Requires admin approval (or instant with approval code)

### Admin
- View pending cart applications
- Approve/reject carts
- Generate approval codes
- View all carts and users
- Platform management

## 🔧 Development

### Project Structure
```
backend/
├── cmd/main.go           # Entry point, routes setup
├── internal/
│   ├── config/          # Environment configuration
│   ├── database/        # PostgreSQL connection
│   ├── handlers/        # HTTP request handlers
│   │   ├── auth.go     # Authentication
│   │   ├── cart.go     # Cart operations
│   │   ├── menu.go     # Menu management
│   │   ├── rating.go   # Ratings & favorites
│   │   └── admin.go    # Admin operations
│   ├── middleware/      # Auth & CORS middleware
│   ├── models/          # Data models & DTOs
│   ├── services/        # Business logic layer
│   │   ├── auth.go     # User authentication
│   │   ├── cart.go     # Cart operations
│   │   ├── menu.go     # Menu operations
│   │   ├── rating.go   # Ratings & favorites
│   │   └── admin.go    # Admin operations
│   └── utils/           # Helper functions
└── migrations/
    └── init.sql         # Database schema
```

### Running Tests
```bash
cd backend
go test ./...
```

### Building for Production
```bash
cd backend
go build -o streetview-api cmd/main.go
./streetview-api
```

## 🌍 Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=streetview
DB_PASSWORD=streetview123
DB_NAME=streetview_db
DB_SSLMODE=disable

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Server
SERVER_PORT=8015
GIN_MODE=debug

# Admin
SUPER_ADMIN_EMAIL=admin@streetview.com
SUPER_ADMIN_PASSWORD=admin123
```

## 🔒 Security

- Passwords hashed with bcrypt
- JWT tokens with 7-day expiration
- Role-based access control (RBAC)
- SQL injection protection via prepared statements
- CORS enabled (configure for production)

## 📱 Mobile App (Next Phase)

The React Native mobile app will include:
- Native iOS & Android apps
- Intuitive UI for consumers and cart owners
- Real-time location features
- Push notifications
- Offline support
- Camera integration for photos

## 🐛 Troubleshooting

### Docker Issues
```bash
# Check if Docker is running
docker ps

# Restart containers
docker-compose down
docker-compose up -d

# View logs
docker-compose logs -f postgres
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
psql -h localhost -U streetview -d streetview_db

# Check if PostGIS is installed
psql streetview_db -c "SELECT PostGIS_version();"
```

### Port Already in Use
```bash
# Change SERVER_PORT in .env file
SERVER_PORT=8081
```

## 📝 API Testing

### Using cURL
See examples in [backend/README.md](backend/README.md)

### Using Postman/Insomnia
1. Import the API endpoints
2. Set base URL: `http://localhost:8015/api/v1`
3. Add Authorization header: `Bearer <token>` for protected routes

## 🗺️ Roadmap

### ✅ Phase 0 - Backend Foundation (Current)
- User authentication
- Cart management
- Geospatial search
- Ratings & favorites
- Admin panel APIs

### 🔜 Phase 1 - Mobile App (Next 6-8 weeks)
- React Native setup
- Authentication screens
- Cart owner dashboard
- Consumer discovery interface
- Menu management UI
- Ratings UI

### 🔮 Phase 2 - Enhanced Features
- Image uploads (S3/CloudFlare R2)
- Push notifications (FCM)
- Google OAuth
- Phone OTP
- Analytics dashboard

### 🚀 Phase 3 - Scale & Polish
- Real-time location updates (WebSocket)
- In-app messaging
- Payment integration
- Social features
- Performance optimization

## 🤝 Contributing

This is a POC/v0 project. Future enhancements and contributions welcome!

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 👥 Team

- **Your Name** - Project Lead

## 📞 Support

For issues or questions:
- Create an issue on GitHub
- Email: admin@streetview.com (update with your email)

## 🎉 Acknowledgments

- Gin framework for excellent HTTP routing
- PostGIS for powerful geospatial capabilities
- The Go community for amazing tools and libraries

---

**Status**: POC/v0 - Backend Complete ✅
**Next**: React Native Mobile App Development 🚀
**Last Updated**: July 12, 2026
