# CRITICAL FIXES REQUIRED - Quick Implementation Guide

## 🚨 Priority 1: Fix Order Data Structure Mismatch

### File: `src/pages/Checkout.jsx`
**Current Issue:** Sending wrong field names for shipping address

**Line 47-66 - Current (WRONG):**
```javascript
const orderData = {
  items: cart.map((item) => ({
    productId: item._id || item.id,
    name: item.name,
    price: item.price,
    quantity: 1,
    size: item.size,
  })),
  shippingAddress: {
    firstName: formData.firstName,     // ❌ Not in backend model
    lastName: formData.lastName,       // ❌ Not in backend model
    email: formData.email,             // ❌ Not in backend model
    phone: formData.phone,             // ❌ Not in backend model
    address: formData.address,         // ❌ Should be "street"
    city: formData.city,
    state: formData.state,
    zipCode: formData.zipCode,
    // ❌ Missing country!
  },
  paymentMethod: formData.paymentMethod,
  totalAmount: subtotal + tax,
}
```

**Required Fix:**
```javascript
const orderData = {
  user: user?._id || user?.id,  // ✅ Add user ID
  orderItems: cart.map((item) => ({
    product: item._id || item.id,
    name: item.name,
    price: item.price,
    quantity: 1,
    size: item.size || "",
  })),
  shippingAddress: {
    street: formData.address,      // ✅ Map "address" to "street"
    city: formData.city,
    state: formData.state,
    zipCode: formData.zipCode,
    country: formData.country || "USA", // ✅ Add country
  },
  paymentMethod: formData.paymentMethod,
  subtotal: subtotal,
  tax: tax,
  shippingCost: 0,
  totalAmount: subtotal + tax,
}
```

### Also Update Form Fields
Add country field to form:
```javascript
const [formData, setFormData] = useState({
  firstName: '',
  lastName: '',
  email: user?.email || '',
  phone: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'USA',  // ✅ Add this
  paymentMethod: 'credit_card',
})
```

Add HTML input:
```jsx
<select name="country" value={formData.country} onChange={handleInputChange}>
  <option value="USA">United States</option>
  <option value="Canada">Canada</option>
  <option value="Mexico">Mexico</option>
  {/* Add more countries */}
</select>
```

### Also Fix Response Handling
**Current (WRONG):**
```javascript
const response = await orderAPI.create(orderData)
setOrderId(response.orderId || response.order?._id)  // ❌ orderId doesn't exist
```

**Required Fix:**
```javascript
const response = await orderAPI.create(orderData)
setOrderId(response.data?._id || response.data?.id)  // ✅ Use data._id
```

---

## 🚨 Priority 2: Add Auth Middleware to Protected Routes

### File: `backend/server.js`

**Current (WRONG):**
```javascript
app.use('/api/auth', authRoutes);
app.use('/api/products', apiRateLimit, productRoutes);  // ❌ No auth check
app.use('/api/orders', apiRateLimit, orderRoutes);     // ❌ No auth check
```

**Required Fix:**
```javascript
// Import middleware
const { verifyToken, isAdmin } = require('./middleware/auth');

// Apply middleware
app.use('/api/auth', authRoutes);
app.use('/api/products', apiRateLimit, productRoutes);
app.use('/api/orders', apiRateLimit, verifyToken, orderRoutes);  // ✅ Add auth
```

### Update routes/orders.js

**Add auth check to POST endpoint:**
```javascript
router.post('/', verifyToken, async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, subtotal, tax, totalAmount } = req.body;
    const userId = req.userId;  // ✅ From verifyToken middleware

    // Validate
    const errors = [];
    if (!orderItems || orderItems.length === 0) {
      errors.push('Order must contain at least one item');
    }
    // ... rest of validation

    const order = await Order.create({
      user: userId,  // ✅ Use authenticated user ID
      orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      tax,
      totalAmount
    });

    sendSuccess(res, order, 'Order created successfully!', 201);
  } catch (error) {
    // ... error handling
  }
});
```

**Add auth check to GET endpoints:**
```javascript
router.get('/', verifyToken, async (req, res) => {
  // Admin only - get all orders
  // TODO: Add admin role check
  // ...
});

router.get('/user/:userId', verifyToken, async (req, res) => {
  // Only allow users to see their own orders
  if (req.userId !== req.params.userId && req.userRole !== 'admin') {
    return sendError(res, 'Not authorized to view these orders', 403);
  }
  // ...
});
```

---

## 🚨 Priority 3: Fix ProtectedRoute Admin Check

### File: `src/components/ProtectedRoute.jsx`

**Current (WRONG):**
```jsx
export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/login" />
  return <Outlet />
}
```

**Required Fix:**
```jsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ requireAdmin = false }) {
  const { user, loading } = useAuth()

  if (loading) return <div className="pt-20 pb-12 text-center">Loading...</div>
  
  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
```

### Update App.jsx routes:
```jsx
// For admin routes, add requireAdmin prop
<Route element={<ProtectedRoute requireAdmin={true} />}>
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/admin/products" element={<AdminProducts />} />
  <Route path="/admin/products/new" element={<AdminProductForm />} />
  <Route path="/admin/products/:id" element={<AdminProductForm />} />
  <Route path="/admin/orders" element={<AdminOrders />} />
</Route>
```

---

## 🚨 Priority 4: Fix Cart Persistence

### File: `src/context/CartContext.jsx`

**Current (WRONG):**
```jsx
import { createContext, useState } from 'react'

export const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])  // ❌ Lost on refresh

  const addToCart = (product) => {
    setCart([...cart, product])
  }

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const clearCart = () => {
    setCart([])
  }

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}
```

**Required Fix:**
```jsx
import { createContext, useState, useEffect } from 'react'

export const CartContext = createContext()

export function CartProvider({ children }) {
  // ✅ Initialize from localStorage
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('hod_cart')
      return savedCart ? JSON.parse(savedCart) : []
    } catch (error) {
      console.error('Failed to load cart:', error)
      return []
    }
  })

  // ✅ Save to localStorage whenever cart changes
  useEffect(() => {
    try {
      localStorage.setItem('hod_cart', JSON.stringify(cart))
    } catch (error) {
      console.error('Failed to save cart:', error)
    }
  }, [cart])

  const addToCart = (product) => {
    setCart([...cart, product])
  }

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const updateCartItem = (index, updates) => {
    const newCart = [...cart]
    newCart[index] = { ...newCart[index], ...updates }
    setCart(newCart)
  }

  const clearCart = () => {
    setCart([])
  }

  return (
    <CartContext.Provider value={{ 
      cart, 
      addToCart, 
      removeFromCart, 
      updateCartItem, 
      clearCart 
    }}>
      {children}
    </CartContext.Provider>
  )
}
```

---

## 🚨 Priority 5: Add User ID to Auth Response

### File: `backend/models/User.js`

Check that User model has all fields. Update `auth.js` routes if needed to return user ID:

```javascript
router.post('/register', async (req, res) => {
  // ... validation and user creation ...

  const token = generateToken(user._id);

  sendSuccess(res, {
    token,
    user: {
      id: user._id,  // ✅ Include ID
      name: user.name,
      email: user.email,
      role: user.role
    }
  }, 'Account created successfully! Welcome to HOD.', 201);
});

router.post('/login', async (req, res) => {
  // ... validation and password check ...

  const token = generateToken(user._id);

  sendSuccess(res, {
    token,
    user: {
      id: user._id,  // ✅ Include ID
      name: user.name,
      email: user.email,
      role: user.role
    }
  }, `Welcome back, ${user.name}!`);
});
```

---

## Summary of Changes

| File | Issue | Fix | Priority |
|------|-------|-----|----------|
| `src/pages/Checkout.jsx` | Wrong field names | Update to match backend model | P1 |
| `backend/server.js` | No auth middleware | Add verifyToken to orders | P1 |
| `backend/routes/orders.js` | No auth check | Add verifyToken middleware | P1 |
| `src/components/ProtectedRoute.jsx` | No admin check | Add role verification | P1 |
| `src/context/CartContext.jsx` | No persistence | Add localStorage | P1 |
| `backend/routes/auth.js` | Response format | Ensure user ID included | P1 |

---

## Testing After Fixes

```bash
# Test 1: Register new user
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "email": "test@test.com",
    "password": "Pass123",
    "confirmPassword": "Pass123"
  }'

# Test 2: Create order with auth
TOKEN="your_token_here"
curl -X POST http://localhost:5001/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "user": "user_id",
    "orderItems": [{"product": "prod_id", "quantity": 1, "name": "Item", "price": 50}],
    "shippingAddress": {
      "street": "123 Main St",
      "city": "NYC",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "paymentMethod": "credit_card",
    "subtotal": 50,
    "tax": 5,
    "totalAmount": 55
  }'
```

---

**IMPORTANT:** Apply these fixes in order of priority. Test each fix before moving to the next.
