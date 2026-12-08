const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const requestLogger = require('./middleware/requestLogger');
const requestMetadata = require('./middleware/requestMetadata');
const rateLimit = require('./middleware/rateLimit');
const { verifyToken } = require('./middleware/auth');
const { sendSuccess, sendError } = require('./utils/responseHandler');
const path = require('path');
const fs = require('fs');

// MongoDB Memory Server for development
let mongoServer;
const useInMemoryDB = process.env.USE_MEMORY_DB === 'true' || process.env.NODE_ENV === 'test';

// Import routes (organized by feature)
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const siteContentRoutes = require('./routes/siteContent');
const categoryRoutes = require('./routes/categories');
const uploadRoutes = require('./routes/upload');
const importRoutes = require('./routes/import');
const rbacRoutes = require('./routes/rbac');
const analyticsRoutes = require('./routes/analytics');
const { router: emailRoutes } = require('./routes/emails');
const { router: experimentsRoutes } = require('./routes/experiments');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
  : ['http://localhost:3001', 'http://localhost:3002'];

app.use(cors({
  origin: corsOrigins,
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
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  sendSuccess(res, {
    status: 'running',
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development'
  }, 'HOD Backend API is healthy');
});

// Serve production frontend assets from Express
const frontendDist = path.join(__dirname, '..', 'dist');
const frontendIndex = path.join(frontendDist, 'index.html');

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
}

// Root Route / SPA fallback
app.get('/', (req, res) => {
  if (fs.existsSync(frontendIndex)) {
    return res.sendFile(frontendIndex);
  }
  return sendSuccess(res, {
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      auth: '/api/auth',
      orders: '/api/orders'
    }
  }, 'Welcome to HOD Backend API');
});

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/') && fs.existsSync(frontendIndex)) {
    return res.sendFile(frontendIndex);
  }
  next();
});

// 404 Handler
app.use((req, res) => {
  sendError(res, `Route ${req.originalUrl} not found`, 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);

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

// MongoDB Connection with Memory Server support
const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod_website';

    if (useInMemoryDB) {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      mongoURI = mongoServer.getUri();
      console.log('📦 Using MongoDB Memory Server for development');
    }

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      socketTimeoutMS: 30000, // 30 second socket timeout
    });
    console.log('✅ MongoDB connected successfully');

    // Seed default roles and admin user
    const Role = require('./models/Role');
    const User = require('./models/User');
    const bcryptjs = require('bcryptjs');

    await Role.seedDefaultRoles();
    console.log('✅ Default roles seeded');

    const adminUser = await User.findOne({ email: 'admin@hod.com' });
    if (!adminUser) {
      const salt = await bcryptjs.genSalt(10);
      const hashedPassword = await bcryptjs.hash('admin123', salt);

      const newAdmin = new User({
        name: 'Admin User',
        email: 'admin@hod.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      await newAdmin.save();
      console.log('✅ Default admin user created: admin@hod.com / admin123');
    }

    // Assign roles to existing users
    const adminRole = await Role.findOne({ name: 'admin' });
    if (adminRole) {
      await User.updateMany(
        { role: 'admin', roleRef: { $exists: false } },
        { roleRef: adminRole._id, permissions: adminRole.permissions }
      );

      const viewerRole = await Role.findOne({ name: 'viewer' });
      if (viewerRole) {
        await User.updateMany(
          { role: 'user', roleRef: { $exists: false } },
          { roleRef: viewerRole._id, permissions: viewerRole.permissions }
        );
      }
      console.log('✅ User roles assigned');
    }
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  if (mongoServer) {
    await mongoServer.stop();
  }
  await mongoose.disconnect();
  process.exit(0);
});

// Connect to database and start server
const startServer = async () => {
  await connectDB();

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

  // Start Server
  const PORT = process.env.PORT || 5001;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📍 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3001'}`);
    console.log(`🛡️  Rate limiting enabled for auth endpoints`);
  });
};

startServer().catch(err => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});

module.exports = app;