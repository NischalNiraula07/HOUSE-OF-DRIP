const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const requestLogger = require('./middleware/requestLogger');
const requestMetadata = require('./middleware/requestMetadata');
const rateLimit = require('./middleware/rateLimit');
const { verifyToken } = require('./middleware/auth');
const { sendSuccess, sendError } = require('./utils/responseHandler');

// Import routes
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const siteContentRoutes = require('./routes/siteContent');
const uploadRoutes = require('./routes/upload');
const importRoutes = require('./routes/import');
const categoryRoutes = require('./routes/categories');
const rbacRoutes = require('./routes/rbac');
const analyticsRoutes = require('./routes/analytics');
const { router: emailRoutes } = require('./routes/emails');
const { router: experimentsRoutes } = require('./routes/experiments');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files for uploads
app.use('/uploads', express.static('uploads'));

// Request metadata (must be before other middleware)
app.use(requestMetadata);

// Request logging
app.use(requestLogger);

// Rate limiting - Apply to API endpoints only
const apiRateLimit = rateLimit(100, 15 * 60 * 1000); // 100 requests per 15 minutes

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod_website';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected successfully');
    
    // Seed default roles
    try {
      const Role = require('./models/Role');
      const User = require('./models/User');
      await Role.seedDefaultRoles();
      console.log('✅ Default roles seeded');
      
      // Assign roles to existing users without roles
      const adminRole = await Role.findOne({ name: 'admin' });
      if (adminRole) {
        // Assign admin role to all users with admin role = 'admin'
        await User.updateMany(
          { role: 'admin', roleRef: { $exists: false } },
          { 
            roleRef: adminRole._id,
            permissions: adminRole.permissions
          }
        );
        
        // Assign viewer role to regular users
        const viewerRole = await Role.findOne({ name: 'viewer' });
        if (viewerRole) {
          await User.updateMany(
            { role: 'user', roleRef: { $exists: false } },
            { 
              roleRef: viewerRole._id,
              permissions: viewerRole.permissions
            }
          );
        }
        
        console.log('✅ User roles assigned');
      }
    } catch (error) {
      console.warn('⚠️ Role assignment warning:', error.message);
    }
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Connect to database
connectDB();

// Cache headers middleware for static data
const cacheHeaders = (req, res, next) => {
  // Products cache for 5 minutes
  if (req.path.includes('/products') && req.method === 'GET') {
    res.setHeader('Cache-Control', 'public, max-age=300'); // 5 minutes
  }
  // Health check cache for 1 minute
  else if (req.path.includes('/health')) {
    res.setHeader('Cache-Control', 'public, max-age=60'); // 1 minute
  }
  next();
};
app.use(cacheHeaders);

// API Routes with rate limiting
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', apiRateLimit, productRoutes);
app.use('/api/orders', apiRateLimit, verifyToken, orderRoutes);
app.use('/api/site-content', siteContentRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/import', importRoutes);
app.use('/api/rbac', verifyToken, rbacRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/experiments', experimentsRoutes);

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  sendSuccess(res, {
    status: 'running',
    database: 'connected',
    environment: process.env.NODE_ENV || 'development'
  }, 'HOD Backend API is healthy');
});

// Root Route
app.get('/', (req, res) => {
  sendSuccess(res, {
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      auth: '/api/auth',
      orders: '/api/orders'
    }
  }, 'Welcome to HOD Backend API');
});

// 404 Handler
app.use((req, res) => {
  sendError(res, `Route ${req.originalUrl} not found`, 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    return sendError(res, 'Validation error', 400, err);
  }
  
  if (err.name === 'CastError') {
    return sendError(res, 'Invalid ID format', 400, err);
  }
  
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 'Invalid token', 401, err);
  }

  sendError(res, 'Internal Server Error', 500, err);
});

// Start Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📍 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3001'}`);
  console.log(`🛡️  Rate limiting enabled for auth endpoints`);
});

module.exports = app;
