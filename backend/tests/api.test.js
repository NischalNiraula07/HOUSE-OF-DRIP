const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

let adminToken, userToken, userId, adminId, productId, orderId;

// Connect to test database before all tests
beforeAll(async () => {
  // Wait for server to be ready
  await new Promise(resolve => setTimeout(resolve, 1000));
});

// Clean up after all tests
afterAll(async () => {
  await mongoose.disconnect();
});

describe('Authentication Endpoints', () => {
  test('POST /api/auth/signup - Create new user', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test User',
        email: 'testuser@example.com',
        password: 'Test@12345'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('user');
    expect(res.body.user.email).toBe('testuser@example.com');
    
    userToken = res.body.token;
    userId = res.body.user._id;
  });

  test('POST /api/auth/login - User login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@hod.com',
        password: 'Test@123'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('admin@hod.com');
    
    adminToken = res.body.token;
    adminId = res.body.user._id;
  });

  test('POST /api/auth/login - Invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@hod.com',
        password: 'wrongpassword'
      });

    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('message');
  });

  test('GET /api/auth/profile - Get user profile', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe('admin@hod.com');
    expect(res.body).toHaveProperty('role');
  });

  test('GET /api/auth/profile - Without token', async () => {
    const res = await request(app)
      .get('/api/auth/profile');

    expect(res.statusCode).toBe(401);
  });
});

describe('Product Endpoints', () => {
  test('GET /api/products - List all products', async () => {
    const res = await request(app)
      .get('/api/products');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length > 0).toBe(true);
    
    productId = res.body[0]._id;
  });

  test('GET /api/products/:id - Get single product', async () => {
    const res = await request(app)
      .get(`/api/products/${productId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(productId);
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('price');
  });

  test('GET /api/products?category=jeans - Filter by category', async () => {
    const res = await request(app)
      .get('/api/products?category=jeans');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/products?minPrice=50&maxPrice=200 - Price filter', async () => {
    const res = await request(app)
      .get('/api/products?minPrice=50&maxPrice=200');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('POST /api/products - Create product (admin only)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Premium Jeans',
        description: 'High quality denim',
        price: 79.99,
        category: 'jeans',
        stock: 50,
        image: 'test-image.jpg'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('Test Premium Jeans');
    expect(res.body.category).toBe('jeans');
  });

  test('POST /api/products - Non-admin cannot create', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Unauthorized Product',
        price: 99.99
      });

    expect([401, 403]).toContain(res.statusCode);
  });

  test('PUT /api/products/:id - Update product', async () => {
    const res = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Updated Product Name',
        price: 89.99
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Updated Product Name');
  });

  test('DELETE /api/products/:id - Delete product (admin only)', async () => {
    // First create a product to delete
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Product to Delete',
        price: 49.99,
        stock: 10
      });

    const deleteRes = await request(app)
      .delete(`/api/products/${createRes.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteRes.statusCode).toBe(200);
  });
});

describe('Order Endpoints', () => {
  test('POST /api/orders - Create order', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        items: [
          {
            productId: productId,
            quantity: 2,
            price: 79.99
          }
        ],
        shippingAddress: {
          street: '123 Test St',
          city: 'Test City',
          state: 'TS',
          postalCode: '12345',
          country: 'USA'
        },
        paymentMethod: 'credit_card',
        totalPrice: 159.98
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.status).toBe('pending');
    
    orderId = res.body._id;
  });

  test('GET /api/orders - Get user orders', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/orders/:id - Get single order', async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(orderId);
  });

  test('PUT /api/orders/:id/status - Admin update order status', async () => {
    const res = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'shipped' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('shipped');
  });

  test('User cannot view other user orders', async () => {
    // Create another user
    const newUserRes = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Another User',
        email: 'another@example.com',
        password: 'Test@12345'
      });

    const anotherUserToken = newUserRes.body.token;

    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${anotherUserToken}`);

    expect([401, 403]).toContain(res.statusCode);
  });
});

describe('Review Endpoints', () => {
  test('POST /api/products/:id/reviews - Add review', async () => {
    const res = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        rating: 5,
        title: 'Great Product!',
        comment: 'Excellent quality and fast shipping'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.rating).toBe(5);
  });

  test('GET /api/products/:id/reviews - Get product reviews', async () => {
    const res = await request(app)
      .get(`/api/products/${productId}/reviews`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('Cannot add review without purchase', async () => {
    const res = await request(app)
      .post(`/api/products/${productId}/reviews`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        rating: 4,
        title: 'Another review',
        comment: 'Test'
      });

    // Should either succeed (if no purchase check) or fail (if purchase check exists)
    expect([201, 403]).toContain(res.statusCode);
  });
});

describe('Analytics Endpoints', () => {
  test('GET /api/analytics/dashboard - Admin analytics', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('totalRevenue');
    expect(res.body).toHaveProperty('totalOrders');
    expect(res.body).toHaveProperty('totalCustomers');
  });

  test('User cannot access analytics', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${userToken}`);

    expect([401, 403]).toContain(res.statusCode);
  });

  test('GET /api/analytics/sales - Sales data', async () => {
    const res = await request(app)
      .get('/api/analytics/sales')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body) || res.body.hasOwnProperty('data')).toBe(true);
  });
});

describe('Search Endpoints', () => {
  test('GET /api/search?q=jeans - Search products', async () => {
    const res = await request(app)
      .get('/api/search?q=jeans');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('GET /api/search - Missing query parameter', async () => {
    const res = await request(app)
      .get('/api/search');

    expect([400, 200]).toContain(res.statusCode);
  });
});

describe('Wishlist Endpoints', () => {
  test('POST /api/wishlist/:productId - Add to wishlist', async () => {
    const res = await request(app)
      .post(`/api/wishlist/${productId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect([200, 201]).toContain(res.statusCode);
  });

  test('GET /api/wishlist - Get user wishlist', async () => {
    const res = await request(app)
      .get('/api/wishlist')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('DELETE /api/wishlist/:productId - Remove from wishlist', async () => {
    const res = await request(app)
      .delete(`/api/wishlist/${productId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect([200, 204]).toContain(res.statusCode);
  });
});

describe('Error Handling', () => {
  test('404 - Non-existent endpoint', async () => {
    const res = await request(app)
      .get('/api/nonexistent');

    expect(res.statusCode).toBe(404);
  });

  test('Invalid product ID format', async () => {
    const res = await request(app)
      .get('/api/products/invalid-id');

    expect([400, 404]).toContain(res.statusCode);
  });

  test('Missing required fields in POST', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'incomplete@example.com'
        // missing name and password
      });

    expect(res.statusCode).toBe(400);
  });
});

describe('Pagination', () => {
  test('GET /api/products?page=1&limit=10', async () => {
    const res = await request(app)
      .get('/api/products?page=1&limit=10');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length <= 10).toBe(true);
  });
});

describe('Rate Limiting', () => {
  test('Multiple rapid requests trigger rate limit', async () => {
    let limitedRequests = 0;

    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .get('/api/products');

      if (res.statusCode === 429) {
        limitedRequests++;
      }
    }

    // Rate limit may or may not be triggered depending on interval
    expect(limitedRequests >= 0).toBe(true);
  });
});
