# Quick Start Guide

## 🚀 Get Up and Running in 5 Minutes

### Step 1: Start Docker Desktop

1. **Open Docker Desktop** on Windows
2. Wait for it to fully start (whale icon should be steady)
3. Verify it's running:
   ```bash
   docker ps
   ```

### Step 2: Start the Database

```bash
# From the street-view directory
docker-compose up -d

# Verify it's running
docker ps
# You should see: streetview_postgres
```

### Step 3: Start the Backend

```bash
cd backend
go run cmd/main.go
```

You should see:
```
Successfully connected to database
Super admin initialized
Server starting on port 8015
```

### Step 4: Test It Works

Open a new terminal and run:

```bash
# Health check
curl http://localhost:8015/health

# Expected output: {"status":"ok"}
```

### Step 5: Login as Admin

```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@streetview.com",
    "password": "admin123"
  }'
```

You should get back a JWT token and user info!

## 🎯 What's Next?

### For Quick Testing
1. Import `backend/postman-collection.json` into Postman
2. Follow the complete flow in `TESTING.md`

### For Development
1. Read `backend/README.md` for API details
2. Check `PROJECT_SUMMARY.md` for architecture overview

### For Mobile App Development
- Backend is ready for React Native integration
- All APIs are CORS-enabled
- JWT authentication is implemented
- Ready to start Phase 1 of mobile app

## 🐛 Troubleshooting

### Problem: Docker won't start
**Solution**: Make sure Docker Desktop is installed and running

### Problem: Port 8015 is already in use
**Solution**: 
```bash
# Edit backend/.env and change:
SERVER_PORT=8081
```

### Problem: Database connection failed
**Solution**:
```bash
# Check if database is running
docker ps

# View logs
docker-compose logs postgres

# Restart if needed
docker-compose restart
```

### Problem: "go: command not found"
**Solution**: Install Go from https://golang.org/dl/

## 📚 Documentation Files

- `README.md` - Main project overview
- `backend/README.md` - Backend API documentation
- `TESTING.md` - Complete testing guide with examples
- `PROJECT_SUMMARY.md` - Comprehensive project summary
- `QUICK_START.md` - This file!

## ✅ Checklist

Before you start developing:
- [ ] Docker Desktop installed and running
- [ ] Go 1.22+ installed
- [ ] Backend starts without errors
- [ ] Health check returns {"status":"ok"}
- [ ] Can login as admin
- [ ] Postman collection imported (optional)

## 🎉 You're Ready!

The backend is complete and fully functional. You now have:
- ✅ User authentication
- ✅ Cart management with geospatial search
- ✅ Menu management
- ✅ Ratings and favorites
- ✅ Admin panel APIs
- ✅ 32 working API endpoints

**Next**: Start building the React Native mobile app! 🚀

---

**Need Help?** See the detailed guides:
- Full setup: `README.md`
- API usage: `backend/README.md`
- Testing: `TESTING.md`
- Architecture: `PROJECT_SUMMARY.md`
