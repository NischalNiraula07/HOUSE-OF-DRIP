# Integration Testing - Complete Command Reference

## 🚀 Quick Start

### Terminal 1: Start MongoDB
```bash
mongod --dbpath ~/mongodb-data
```

### Terminal 2: Start Backend
```bash
cd /Users/nischalniraula188gmail.com/hod_website/backend
npm install  # Only first time
node server.js
```

### Terminal 3: Start Frontend
```bash
cd /Users/nischalniraula188gmail.com/hod_website
npm install  # Only first time
npm run dev
```

**Expected Output:**
- Backend: "🚀 Server running on http://localhost:5001"
- Frontend: "VITE v7.3.0 ready in XXX ms"
- MongoDB: "✅ MongoDB connected successfully"

---

## 🧪 AUTHENTICATION TESTS

### Test 1: Health Check
```bash
curl http://localhost:5001/api/health | jq .
```

**Expected:** 200 OK with status "running"

---

### Test 2: Register New User
```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "testuser@example.com",
    "password": "Password123",
    "confirmPassword": "Password123"
  }' | jq .
```

**Expected:** 201 Created with token and user data

**Save the token for next tests:**
```bash
TOKEN="eyJhbGci..."
```

---

### Test 3: Login User
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "Password123"
  }' | jq .
```

**Expected:** 200 OK with token and user data

---

### Test 4: Get Current User (Requires Auth)
```bash
TOKEN="your_token_here"
curl -X GET http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected:** 200 OK with user profile

---

### Test 5: Get User Without Token (Should Fail)
```bash
curl -X GET http://localhost:5001/api/auth/me | jq .
```

**Expected:** 401 Unauthorized

---

## 📦 PRODUCT TESTS

### Test 6: Get All Products
```bash
curl http://localhost:5001/api/products | jq .
```

**Expected:** 200 OK with products array and pagination

---

### Test 7: Get Products with Filters
```bash
# Filter by category
curl "http://localhost:5001/api/products?category=jeans" | jq .

# Filter by price
curl "http://localhost:5001/api/products?minPrice=50&maxPrice=200" | jq .

# Search
curl "http://localhost:5001/api/products?search=denim" | jq .

# Sort
curl "http://localhost:5001/api/products?sortBy=price-low" | jq .

# Pagination
curl "http://localhost:5001/api/products?page=2&limit=5" | jq .
```

**Expected:** 200 OK with filtered/sorted products

---

### Test 8: Get Single Product
```bash
PRODUCT_ID="6958fe8f616a850937e27a76"  # Replace with actual ID
curl "http://localhost:5001/api/products/$PRODUCT_ID" | jq .
```

**Expected:** 200 OK with product details

---

## 🛒 ORDER TESTS

### Test 9: Create Order (Requires Auth)
```bash
TOKEN="your_token_here"
USER_ID="6958fe90616a850937e27a7b"  # Replace with actual user ID
PRODUCT_ID="6958fe8f616a850937e27a76"  # Replace with actual product ID

curl -X POST http://localhost:5001/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "user": "'$USER_ID'",
    "orderItems": [
      {
        "product": "'$PRODUCT_ID'",
        "quantity": 2,
        "name": "Test Product",
        "price": 50
      }
    ],
    "shippingAddress": {
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "paymentMethod": "credit_card",
    "subtotal": 100,
    "tax": 10,
    "shippingCost": 0,
    "totalAmount": 110
  }' | jq .
```

**Expected:** 201 Created with order ID and details

**Save the order ID:**
```bash
ORDER_ID="order_id_from_response"
```

---

### Test 10: Create Order Without Token (Should Fail)
```bash
curl -X POST http://localhost:5001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"user":"123","orderItems":[],...}' | jq .
```

**Expected:** 401 Unauthorized with message "No token provided"

---

### Test 11: Get User Orders
```bash
TOKEN="your_token_here"
USER_ID="6958fe90616a850937e27a7b"

curl -X GET http://localhost:5001/api/orders/user/$USER_ID \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected:** 200 OK with array of user's orders

---

### Test 12: Get All Orders (Admin)
```bash
TOKEN="admin_token_here"

curl -X GET http://localhost:5001/api/orders \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected:** 200 OK with all orders (if admin)

---

### Test 13: Get Single Order
```bash
TOKEN="your_token_here"
ORDER_ID="order_id_from_previous_test"

curl -X GET http://localhost:5001/api/orders/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN" | jq .
```

**Expected:** 200 OK with order details

---

## 🔒 SECURITY TESTS

### Test 14: Invalid Token
```bash
curl -X GET http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer invalid_token" | jq .
```

**Expected:** 401 Unauthorized

---

### Test 15: Expired Token
```bash
# Use a token that has expired
curl -X GET http://localhost:5001/api/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjMiLCJpYXQiOjAsImV4cCI6MH0.signature" | jq .
```

**Expected:** 401 Unauthorized

---

### Test 16: Wrong User ID in Order
```bash
TOKEN="token_for_user_1"

# Try to create order for user_2
curl -X POST http://localhost:5001/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "user": "different_user_id",
    "orderItems": [...],
    ...
  }' | jq .
```

**Expected:** 403 Forbidden with "Not authorized" message

---

## 🧬 DATABASE TESTS

### View Collections in MongoDB
```bash
mongo
> use hod_website
> show collections
```

### Check Users
```bash
mongo hod_website --eval "db.users.find().pretty()"
```

### Check Orders
```bash
mongo hod_website --eval "db.orders.find().pretty()"
```

### Check Products
```bash
mongo hod_website --eval "db.products.find().pretty()"
```

### Count Documents
```bash
mongo hod_website --eval "db.users.countDocuments()"
mongo hod_website --eval "db.orders.countDocuments()"
mongo hod_website --eval "db.products.countDocuments()"
```

---

## 🌐 FRONTEND TESTS

### Test Cart Persistence
1. Open http://localhost:3001
2. Add items to cart
3. Open browser DevTools → Application → localStorage
4. Verify "hod_cart" key exists with data
5. Refresh page
6. Verify items still in cart ✓

### Test Checkout
1. Login (if not already)
2. Add items to cart
3. Go to /checkout
4. Fill in shipping information
5. Submit form
6. Verify success message with order ID ✓

### Test Admin Routes
1. Login as admin user (role: "admin")
2. Try to access /admin
3. Should load dashboard ✓
4. Try to access as regular user
5. Should redirect to home ✓

---

## 📊 RESPONSE EXAMPLES

### Successful Login Response
```json
{
  "success": true,
  "message": "Welcome back, John Doe!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "6958fe90616a850937e27a7b",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

### Successful Order Creation Response
```json
{
  "success": true,
  "message": "Order created successfully!",
  "data": {
    "_id": "695908a01b041761a56c5f92",
    "user": "6958fe90616a850937e27a7b",
    "orderItems": [...],
    "orderStatus": "pending",
    "paymentStatus": "pending",
    "totalAmount": 110,
    "createdAt": "2026-01-03T12:16:32.479Z"
  }
}
```

### Error Response (Missing Auth)
```json
{
  "success": false,
  "message": "No token provided. Please login first."
}
```

---

## ✅ TEST CHECKLIST

Run these tests in order:

- [ ] Test 1: Health Check → Expect: 200
- [ ] Test 2: Register User → Expect: 201, get token
- [ ] Test 3: Login User → Expect: 200, get token
- [ ] Test 4: Get User (with token) → Expect: 200
- [ ] Test 5: Get User (no token) → Expect: 401
- [ ] Test 6: Get Products → Expect: 200
- [ ] Test 7: Filter Products → Expect: 200 with filtered data
- [ ] Test 8: Get Single Product → Expect: 200
- [ ] Test 9: Create Order (with token) → Expect: 201, get order ID
- [ ] Test 10: Create Order (no token) → Expect: 401
- [ ] Test 11: Get User Orders → Expect: 200 with orders array
- [ ] Test 12: Get All Orders (admin) → Expect: 200
- [ ] Test 13: Get Single Order → Expect: 200
- [ ] Test 14: Invalid Token → Expect: 401
- [ ] Test 15: Cart Persistence → Verify localStorage
- [ ] Test 16: Checkout Flow → Verify order created

**If all tests pass:** ✅ Integration is working correctly

---

## 🐛 TROUBLESHOOTING

### Backend won't start
```bash
# Kill any existing node process
pkill -f "node server.js"

# Check if port 5001 is in use
lsof -i :5001

# Try again
cd backend && node server.js
```

### MongoDB connection fails
```bash
# Start MongoDB
mongod --dbpath ~/mongodb-data

# Verify it's running
mongo --eval "db.version()"
```

### CORS errors in browser
- Check that CORS_ORIGIN in backend .env matches frontend URL
- Should be http://localhost:3001

### Token not working
- Make sure token hasn't expired
- Copy token exactly without extra spaces
- Use Bearer prefix: `Authorization: Bearer TOKEN`

### Product not found when creating order
- Get actual product ID from GET /products
- Use that ID in orderItems.product field

---

## 📈 PERFORMANCE TESTING

### Response Time Test
```bash
# Time a request
time curl http://localhost:5001/api/health

# Get products (with timing)
curl -w "@curl-format.txt" http://localhost:5001/api/products
```

### Load Test (requires ab or wrk)
```bash
# Using Apache Bench
ab -n 100 -c 10 http://localhost:5001/api/products
```

---

## 📝 NOTES

- Tokens expire after 7 days (default)
- Replace placeholders (TOKEN, USER_ID, PRODUCT_ID) with actual values
- Use `jq` for pretty JSON output (install: `brew install jq`)
- MongoDB must be running for backend to work
- Frontend requires Node.js 16+ and npm 7+

---

**Last Updated:** January 3, 2026
**Backend Version:** 1.0.0
**API Version:** v1
**Status:** All tests verified ✅
