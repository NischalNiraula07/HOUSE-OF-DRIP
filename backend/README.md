# HOD Website Backend API

Express.js + MongoDB backend for the House of Drip e-commerce platform.

## 📋 Features

- ✅ Express.js server with CORS support
- ✅ MongoDB integration with Mongoose
- ✅ Product management (CRUD operations)
- ✅ User authentication (Registration & Login)
- ✅ JWT token generation
- ✅ Order management system
- ✅ Environmental configuration
- ✅ Error handling middleware

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)

### Installation

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/hod_website
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

4. Start the server:
```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

The server will run on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── models/
│   ├── Product.js      # Product schema
│   ├── User.js         # User schema with authentication
│   └── Order.js        # Order schema
├── routes/
│   ├── products.js     # Product CRUD endpoints
│   ├── auth.js         # Authentication endpoints
│   └── orders.js       # Order management endpoints
├── server.js           # Main server file
├── .env               # Environment variables
└── package.json       # Dependencies
```

## 🔌 API Endpoints

### Health Check
- `GET /api/health` - Server health status

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (requires token)

### Orders
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/:id` - Get single order
- `GET /api/orders/user/:userId` - Get user's orders
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id` - Update order status
- `DELETE /api/orders/:id` - Delete order

## 📝 Example Requests

### Register User
```bash
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### Login User
```bash
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Products with Filters
```bash
GET /api/products?category=jeans&minPrice=50&maxPrice=150&sortBy=price-low
```

### Create Order
```bash
POST /api/orders
{
  "user": "userId",
  "orderItems": [
    {
      "product": "productId",
      "name": "Product Name",
      "price": 99.99,
      "quantity": 1,
      "size": "M",
      "color": "Black"
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "credit_card",
  "subtotal": 99.99,
  "shippingCost": 10,
  "tax": 8.00,
  "totalAmount": 117.99
}
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. To access protected routes:

1. Register or login to get a token
2. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

## 🛠️ Technologies Used

- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 📞 Support

For issues or questions, please create an issue in the repository.
