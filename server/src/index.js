import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import productRoutes from './routes/products.js';
import adminRoutes from './routes/admin.js';
import commerceRoutes from './routes/commerce.js';
import mediaRoutes from './routes/media.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || process.env.CLIENT_URL || '*',
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static('public'));
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // Add security headers

// Rate limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'House of Drip API' });
});

app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/commerce', commerceRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/auth', authLimiter, authRoutes); // Apply rate limiting to auth routes
app.use('/api/', generalLimiter);
app.use('/api/auth/', authLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB and start server
const startServer = async () => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod';
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.warn('MongoDB connection failed - running in offline mode:', error.message);
  }
};

startServer();