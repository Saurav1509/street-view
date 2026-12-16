# API Testing Guide

## Setup Testing Environment

### 1. Start the Backend
```bash
# Make sure Docker is running
docker-compose up -d

# Start the API server
cd backend
go run cmd/main.go
```

### 2. Verify Health
```bash
curl http://localhost:8015/health
# Expected: {"status":"ok"}
```

## Complete Testing Flow

### Step 1: Admin Login & Setup

**1.1 Login as Admin**
```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@streetview.com",
    "password": "admin123"
  }'
```

Save the `token` from the response. Let's call it `ADMIN_TOKEN`.

**1.2 Generate Approval Codes**
```bash
curl -X POST http://localhost:8015/api/v1/admin/approval-codes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "count": 5
  }'
```

Save one of the generated codes. Let's call it `APPROVAL_CODE`.

### Step 2: Register Users

**2.1 Register Consumer**
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "consumer@test.com",
    "password": "test123",
    "name": "Test Consumer",
    "role": "consumer"
  }'
```

**2.2 Register Cart Owner (Without Approval Code)**
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner1@test.com",
    "password": "test123",
    "name": "Pending Cart Owner",
    "role": "cart_owner"
  }'
```

**2.3 Register Cart Owner (With Approval Code)**
```bash
curl -X POST http://localhost:8015/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner2@test.com",
    "password": "test123",
    "name": "Approved Cart Owner",
    "role": "cart_owner",
    "approval_code": "APPROVAL_CODE"
  }'
```

### Step 3: Login as Cart Owner

```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner2@test.com",
    "password": "test123"
  }'
```

Save the `token`. Let's call it `OWNER_TOKEN`.

### Step 4: Create & Manage Cart

**4.1 Create Cart**
```bash
curl -X POST http://localhost:8015/api/v1/carts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Delhi Street Food",
    "description": "Best chaat and pav bhaji in town",
    "food_category": "indian"
  }'
```

Save the `id` from response. Let's call it `CART_ID`.

**4.2 Get My Cart**
```bash
curl -X GET http://localhost:8015/api/v1/carts/my/cart \
  -H "Authorization: Bearer OWNER_TOKEN"
```

**4.3 Update Cart Location**
```bash
curl -X PUT http://localhost:8015/api/v1/carts/CART_ID/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090
  }'
```

**4.4 Open the Cart**
```bash
curl -X PUT http://localhost:8015/api/v1/carts/CART_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "is_open": true
  }'
```

### Step 5: Add Menu Items

**5.1 Add First Item**
```bash
curl -X POST http://localhost:8015/api/v1/carts/CART_ID/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Pav Bhaji",
    "description": "Spicy vegetable curry with butter-toasted bread",
    "price": 60,
    "display_order": 1
  }'
```

Save the `id`. Let's call it `ITEM_ID`.

**5.2 Add More Items**
```bash
curl -X POST http://localhost:8015/api/v1/carts/CART_ID/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Vada Pav",
    "description": "Spicy potato fritter in a bun",
    "price": 20,
    "display_order": 2
  }'

curl -X POST http://localhost:8015/api/v1/carts/CART_ID/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Masala Chai",
    "description": "Indian spiced tea",
    "price": 15,
    "display_order": 3
  }'
```

**5.3 Update Menu Item (Mark as Sold Out)**
```bash
curl -X PUT http://localhost:8015/api/v1/carts/CART_ID/menu/ITEM_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "is_available": false
  }'
```

**5.4 Get Menu**
```bash
curl -X GET http://localhost:8015/api/v1/carts/CART_ID/menu
```

### Step 6: Consumer Actions

**6.1 Login as Consumer**
```bash
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "consumer@test.com",
    "password": "test123"
  }'
```

Save the `token`. Let's call it `CONSUMER_TOKEN`.

**6.2 Search Nearby Carts (5km radius)**
```bash
curl -X POST http://localhost:8015/api/v1/carts/search \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "radius": 5000
  }'
```

**6.3 Search Nearby Carts (12km radius for list view)**
```bash
curl -X POST http://localhost:8015/api/v1/carts/search \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "radius": 12000
  }'
```

**6.4 View Cart Details**
```bash
curl -X GET http://localhost:8015/api/v1/carts/CART_ID
```

**6.5 Add to Favorites**
```bash
curl -X POST http://localhost:8015/api/v1/favorites/CART_ID \
  -H "Authorization: Bearer CONSUMER_TOKEN"
```

**6.6 Get My Favorites**
```bash
curl -X GET http://localhost:8015/api/v1/favorites \
  -H "Authorization: Bearer CONSUMER_TOKEN"
```

**6.7 Check if Favorited**
```bash
curl -X GET http://localhost:8015/api/v1/favorites/CART_ID/check \
  -H "Authorization: Bearer CONSUMER_TOKEN"
```

**6.8 Rate the Cart**
```bash
curl -X POST http://localhost:8015/api/v1/carts/CART_ID/ratings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CONSUMER_TOKEN" \
  -d '{
    "rating": 5,
    "review_text": "Amazing food! Best pav bhaji in the city!"
  }'
```

**6.9 Get Cart Ratings**
```bash
curl -X GET http://localhost:8015/api/v1/carts/CART_ID/ratings
```

### Step 7: Admin Actions

**7.1 View Pending Carts**
```bash
curl -X GET http://localhost:8015/api/v1/admin/carts/pending \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**7.2 Approve Pending Cart**

First, you need the PENDING_CART_ID from Step 2.2's cart creation.

```bash
# Login as pending cart owner first
curl -X POST http://localhost:8015/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner1@test.com",
    "password": "test123"
  }'

# Create cart
curl -X POST http://localhost:8015/api/v1/carts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PENDING_OWNER_TOKEN" \
  -d '{
    "name": "Mumbai Street Snacks",
    "description": "Authentic Mumbai street food",
    "food_category": "street_snacks"
  }'

# Now admin approves it
curl -X PUT http://localhost:8015/api/v1/admin/carts/PENDING_CART_ID/approve \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "status": "approved"
  }'
```

**7.3 View All Carts**
```bash
curl -X GET http://localhost:8015/api/v1/admin/carts \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**7.4 View All Approval Codes**
```bash
curl -X GET http://localhost:8015/api/v1/admin/approval-codes \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Testing Edge Cases

### 1. Cart Owner Can't Open Unapproved Cart
```bash
curl -X PUT http://localhost:8015/api/v1/carts/PENDING_CART_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer PENDING_OWNER_TOKEN" \
  -d '{
    "is_open": true
  }'
# Expected: Error - "cart must be approved before it can be opened"
```

### 2. Consumer Can't Create Carts
```bash
curl -X POST http://localhost:8015/api/v1/carts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CONSUMER_TOKEN" \
  -d '{
    "name": "Should Fail",
    "food_category": "indian"
  }'
# Expected: 403 Forbidden
```

### 3. Cart Owner Can't Modify Another Cart
```bash
curl -X PUT http://localhost:8015/api/v1/carts/ANOTHER_CART_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "is_open": false
  }'
# Expected: Error - "unauthorized to update this cart"
```

### 4. Search Only Returns Open Carts
```bash
# Close the cart first
curl -X PUT http://localhost:8015/api/v1/carts/CART_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "is_open": false
  }'

# Search again
curl -X POST http://localhost:8015/api/v1/carts/search \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 28.6139,
    "longitude": 77.2090,
    "radius": 5000
  }'
# Expected: Empty array or carts without this CART_ID
```

## Food Categories Available

- `indian` - Indian cuisine
- `chinese` - Chinese cuisine
- `fast_food` - Fast food
- `beverages` - Drinks and beverages
- `desserts` - Sweets and desserts
- `street_snacks` - Street snacks
- `healthy` - Healthy options
- `other` - Other categories

## Testing with Different Locations

### Delhi
```json
{
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

### Mumbai
```json
{
  "latitude": 19.0760,
  "longitude": 72.8777
}
```

### Bangalore
```json
{
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

## Postman Collection

Import `postman-collection.json` into Postman for easier testing:
1. Open Postman
2. Click Import
3. Select `backend/postman-collection.json`
4. All endpoints will be available with pre-configured requests

The collection automatically saves tokens from login responses!

## Expected Response Formats

### Success Response
```json
{
  "message": "Operation successful",
  "data": { /* result data */ }
}
```

### Error Response
```json
{
  "error": "Error message description"
}
```

### List Response (Carts, Menu Items, etc.)
```json
[
  { /* item 1 */ },
  { /* item 2 */ }
]
```

## Quick Reset

To reset everything and start fresh:
```bash
# Stop and remove all data
docker-compose down -v

# Start fresh
docker-compose up -d

# Wait for database to initialize
sleep 5

# Restart backend
cd backend
go run cmd/main.go
```

Admin account will be recreated automatically!
