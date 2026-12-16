# Port Update Summary - Changed to 8015

**Date**: July 12, 2026  
**Change**: Updated all references from port 8080 to port **8015**

---

## ✅ Files Updated

### Documentation Files (All *.md files)
- ✅ `README.md` - Main project documentation
- ✅ `backend/README.md` - Backend API documentation
- ✅ `TESTING.md` - Complete testing guide
- ✅ `QUICK_START.md` - Quick start guide
- ✅ `PROJECT_SUMMARY.md` - Project summary

### Configuration Files
- ✅ `backend/.env.example` - Environment template
- ✅ `backend/postman-collection.json` - Postman API collection
- ✅ `run-backend.bat` - Windows batch script

### Your Manual Update
- ✅ `backend/.env` - Your environment file (already updated by you)

---

## 🚀 Updated Base URL

**New API Base URL**:
```
http://localhost:8015/api/v1
```

---

## 📝 Quick Reference - Updated Commands

### Health Check
```bash
curl http://localhost:8015/health
# Expected: {"status":"ok"}
```

### Login as Admin
```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@streetview.com",
    "password": "admin123"
  }'
```

### Register Consumer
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

---

## 🎯 How to Run the Backend

### Option 1: Using the Batch Script
```bash
# From street-view directory
run-backend.bat
```

### Option 2: Direct Command
```bash
cd backend
go run cmd/main.go
```

The backend will automatically use port **8015** from your `.env` file.

---

## 📋 Verification Checklist

After starting the backend, verify everything works:

- [ ] Backend starts without errors
- [ ] Health endpoint responds: `curl http://localhost:8015/health`
- [ ] Admin login works
- [ ] All documentation shows port 8015
- [ ] Postman collection uses port 8015

---

## 🔍 What Was Changed

### In All Documentation (*.md files):
- All `http://localhost:8080` → `http://localhost:8015`
- All `curl` examples updated
- All port references updated

### In Postman Collection:
- Base URL variable: `http://localhost:8015/api/v1`
- All endpoint URLs updated

### In Configuration:
- `.env.example`: `SERVER_PORT=8015`
- `run-backend.bat`: `SET SERVER_PORT=8015`

---

## 📖 Testing the APIs

You can now follow any of these guides with the correct port:

1. **Quick Start**: `QUICK_START.md` - Get up and running in 5 minutes
2. **Full Testing Guide**: `TESTING.md` - Complete API testing flow
3. **API Documentation**: `backend/README.md` - All endpoints documented

All examples in these files now use port **8015**!

---

## 🎉 Ready to Go!

Everything is updated to use port **8015**. You can now:

1. Start the backend: `go run cmd/main.go` from the backend directory
2. Follow any documentation guide - all ports are correct
3. Import the Postman collection - it uses port 8015
4. Run all the curl examples - they all use port 8015

**Have fun testing the APIs!** 🚀

---

*Last Updated: July 12, 2026 at 16:36 UTC*
