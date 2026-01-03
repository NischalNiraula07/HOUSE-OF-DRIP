# HOD Backend API Documentation

## Overview
House of Denim (HOD) E-commerce Backend API with comprehensive product management, user authentication, and order processing.

## Base URL
```
http://localhost:5001/api
```

## Response Format

All API responses follow a standardized format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ },
  "timestamp": "2026-01-03T10:30:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2026-01-03T10:30:00.000Z"
}
```

### Validation Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Error 1", "Error 2"],
  "timestamp": "2026-01-03T10:30:00.000Z"
}
```

## HTTP Status Codes
- `200` OK - Request successful
- `201` Created - Resource created successfully
- `400` Bad Request - Validation error or malformed request
- `401` Unauthorized - Authentication required or invalid token
- `404` Not Found - Resource not found
- `409` Conflict - Resource already exists (e.g., duplicate email)
- `500` Internal Server Error - Server error

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Validation Rules:**
- Name: Required, non-empty
- Email: Valid email format
- Password: Minimum 6 characters
- ConfirmPassword: Must match password

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully! Welcome to HOD.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

**Errors:**
- 400: Missing required fields, invalid email format, password mismatch
- 409: Email already registered

---

### 2. Login User
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Welcome back, John Doe!",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

**Errors:**
- 400: Missing email or password
- 401: Invalid email or password

---

### 3. Get Current User
**GET** `/auth/me`

Get details of authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "User information retrieved successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "phone": "+1234567890",
    "address": "123 Main St, City, State"
  }
}
```

**Errors:**
- 401: No token provided or invalid token

---

## Product Endpoints

### 1. Get All Products
**GET** `/products`

Retrieve products with filtering, sorting, and pagination.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `search` | string | Search by product name or description |
| `category` | string | Filter by category (e.g., "mens", "womens") |
| `minPrice` | number | Minimum price filter |
| `maxPrice` | number | Maximum price filter |
| `sortBy` | string | Sort by: "newest", "price-low", "price-high", "rating" |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

**Example Request:**
```
GET /products?category=mens&minPrice=50&maxPrice=200&sortBy=price-high&page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Classic Blue Jeans",
      "description": "Premium denim jeans",
      "price": 89.99,
      "category": "mens",
      "stock": 50,
      "rating": 4.5,
      "sizes": ["28", "30", "32"],
      "colors": ["Blue", "Black"],
      "emoji": "👖"
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "pages": 5,
    "limit": 10
  }
}
```

**Errors:**
- 500: Server error during retrieval

---

### 2. Get Single Product
**GET** `/products/{id}`

Retrieve details of a specific product.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Response (200):**
```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Classic Blue Jeans",
    "description": "Premium denim jeans with perfect fit",
    "price": 89.99,
    "category": "mens",
    "stock": 50,
    "rating": 4.5,
    "sizes": ["28", "30", "32"],
    "colors": ["Blue", "Black"],
    "emoji": "👖",
    "createdAt": "2025-12-01T10:00:00.000Z"
  }
}
```

**Errors:**
- 400: Invalid product ID format
- 404: Product not found

---

### 3. Create Product (Admin)
**POST** `/products`

Create a new product. (Requires admin authentication)

**Request Body:**
```json
{
  "name": "Premium Denim",
  "description": "High-quality denim jeans",
  "price": 99.99,
  "category": "mens",
  "stock": 100,
  "sizes": ["28", "30", "32", "34"],
  "colors": ["Blue", "Black", "Gray"],
  "emoji": "👖"
}
```

**Validation Rules:**
- Name: Required, non-empty
- Price: Required, must be ≥ 0
- Category: Required, non-empty
- Stock: Required, must be ≥ 0
- Description: Maximum 1000 characters

**Response (201):**
```json
{
  "success": true,
  "message": "Product created successfully!",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Premium Denim",
    "price": 99.99,
    "category": "mens",
    "stock": 100
  }
}
```

**Errors:**
- 400: Validation failed, missing required fields
- 500: Server error during creation

---

### 4. Update Product (Admin)
**PUT** `/products/{id}`

Update an existing product.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Request Body:**
```json
{
  "price": 109.99,
  "stock": 80
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Product updated successfully!",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Premium Denim",
    "price": 109.99,
    "stock": 80
  }
}
```

**Errors:**
- 400: Validation failed or invalid ID format
- 404: Product not found

---

### 5. Delete Product (Admin)
**DELETE** `/products/{id}`

Delete a product.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Response (200):**
```json
{
  "success": true,
  "message": "Product deleted successfully!",
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Premium Denim"
  }
}
```

**Errors:**
- 400: Invalid ID format
- 404: Product not found

---

## Order Endpoints

### 1. Create Order
**POST** `/orders`

Create a new order.

**Request Body:**
```json
{
  "user": "507f1f77bcf86cd799439011",
  "orderItems": [
    {
      "product": "507f1f77bcf86cd799439012",
      "quantity": 2,
      "price": 89.99
    }
  ],
  "shippingAddress": "123 Main St, New York, NY 10001",
  "paymentMethod": "credit_card",
  "subtotal": 179.98,
  "shippingCost": 10.00,
  "tax": 15.30,
  "totalAmount": 205.28
}
```

**Validation Rules:**
- User: Required, valid MongoDB ObjectId
- OrderItems: Required, non-empty array
- ShippingAddress: Required, non-empty
- PaymentMethod: Required
- TotalAmount: Required, must be > 0

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully! You will receive a confirmation email soon.",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "user": "507f1f77bcf86cd799439011",
    "totalAmount": 205.28,
    "orderStatus": "pending",
    "paymentStatus": "pending",
    "createdAt": "2026-01-03T10:30:00.000Z"
  }
}
```

**Errors:**
- 400: Missing required fields or validation failed
- 500: Server error during order creation

---

### 2. Get All Orders (Admin)
**GET** `/orders`

Retrieve all orders with optional filtering and pagination.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by order status |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10) |

**Example Request:**
```
GET /orders?status=pending&page=1&limit=20
```

**Response (200):**
```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "user": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "totalAmount": 205.28,
      "orderStatus": "pending",
      "paymentStatus": "pending"
    }
  ],
  "pagination": {
    "total": 42,
    "page": 1,
    "pages": 3,
    "limit": 20
  }
}
```

---

### 3. Get User Orders
**GET** `/orders/user/{userId}`

Get all orders for a specific user.

**Path Parameters:**
- `userId` (string) - MongoDB ObjectId

**Response (200):**
```json
{
  "success": true,
  "message": "Found 5 orders",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "totalAmount": 205.28,
      "orderStatus": "delivered",
      "paymentStatus": "completed",
      "createdAt": "2025-12-20T10:00:00.000Z"
    }
  ]
}
```

**Errors:**
- 400: Invalid user ID format
- 500: Server error during retrieval

---

### 4. Get Single Order
**GET** `/orders/{id}`

Get details of a specific order.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Response (200):**
```json
{
  "success": true,
  "message": "Order details retrieved successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "user": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890"
    },
    "orderItems": [
      {
        "product": { "_id": "...", "name": "Classic Blue Jeans" },
        "quantity": 2,
        "price": 89.99
      }
    ],
    "totalAmount": 205.28,
    "orderStatus": "pending",
    "paymentStatus": "pending"
  }
}
```

**Errors:**
- 400: Invalid order ID format
- 404: Order not found

---

### 5. Update Order Status (Admin)
**PUT** `/orders/{id}`

Update order or payment status.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Request Body:**
```json
{
  "orderStatus": "shipped",
  "paymentStatus": "completed",
  "trackingNumber": "TRACK123456"
}
```

**Valid Status Values:**

Order Status:
- `pending` - Order received
- `confirmed` - Order confirmed
- `shipped` - Order sent
- `delivered` - Order delivered
- `cancelled` - Order cancelled

Payment Status:
- `pending` - Payment pending
- `completed` - Payment received
- `failed` - Payment failed
- `refunded` - Payment refunded

**Response (200):**
```json
{
  "success": true,
  "message": "Order updated successfully!",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "orderStatus": "shipped",
    "paymentStatus": "completed",
    "trackingNumber": "TRACK123456"
  }
}
```

**Errors:**
- 400: Invalid status value or ID format
- 404: Order not found

---

### 6. Delete Order (Admin)
**DELETE** `/orders/{id}`

Delete an order.

**Path Parameters:**
- `id` (string) - MongoDB ObjectId

**Response (200):**
```json
{
  "success": true,
  "message": "Order deleted successfully!",
  "data": {
    "id": "507f1f77bcf86cd799439013",
    "orderNumber": "507f1f77bcf86cd799439013"
  }
}
```

**Errors:**
- 400: Invalid ID format
- 404: Order not found

---

## System Endpoints

### 1. Health Check
**GET** `/health`

Check if server is running and database is connected.

**Response (200):**
```json
{
  "success": true,
  "message": "HOD Backend API is healthy",
  "data": {
    "status": "running",
    "database": "connected",
    "environment": "development"
  }
}
```

### 2. API Info
**GET** `/`

Get API information and available endpoints.

**Response (200):**
```json
{
  "success": true,
  "message": "Welcome to HOD Backend API",
  "data": {
    "version": "1.0.0",
    "endpoints": {
      "health": "/api/health",
      "products": "/api/products",
      "auth": "/api/auth",
      "orders": "/api/orders"
    }
  }
}
```

---

## Error Handling

### Common Error Scenarios

**Validation Errors (400)**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Email is required",
    "Password must be at least 6 characters"
  ]
}
```

**Authentication Errors (401)**
```json
{
  "success": false,
  "message": "Invalid or expired token. Please login again."
}
```

**Not Found Errors (404)**
```json
{
  "success": false,
  "message": "Product not found. It may have been deleted."
}
```

**Duplicate Resource Errors (409)**
```json
{
  "success": false,
  "message": "Email already registered. Please use another email or try logging in."
}
```

**Server Errors (500)**
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

## Best Practices

1. **Always include Authorization header for protected routes:**
   ```
   Authorization: Bearer <your_jwt_token>
   ```

2. **Store JWT tokens securely** in localStorage or httpOnly cookies

3. **Token Expiration:** Tokens expire in 7 days. Re-authenticate when token expires.

4. **Pagination:** For large datasets, always use pagination to improve performance

5. **Error Handling:** Check `success` field and appropriate HTTP status codes

6. **Rate Limiting:** Be mindful of request frequency to avoid being rate-limited

---

## Development Notes

- All timestamps are in ISO 8601 format
- MongoDB ObjectIds are 24-character hex strings
- Email addresses are case-insensitive (normalized to lowercase)
- Passwords are hashed using bcryptjs (never stored in plain text)
- Request/Response logging available in `logs/` directory
