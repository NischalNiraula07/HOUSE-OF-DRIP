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

    // Auto-seed products if collection is empty
    const Product = mongoose.model('Product', new mongoose.Schema({
      name: String,
      slug: String,
      price: Number,
    }));

    const count = await Product.countDocuments({});
    if (count === 0) {
      console.log('Seeding initial products...');
      await Product.insertMany([
        { name: 'Raw Selvedge 16 oz', slug: 'raw-selvedge-pants', price: 249.99 },
        { name: 'Washed Selvedge', slug: 'washed-selvedge-pants', price: 229.99 },
        { name: 'Black Selvedge', slug: 'black-selvedge-pants', price: 259.99 },
        { name: 'Slim Selvedge', slug: 'slim-fit-selvedge-pants', price: 269.99 },
        { name: 'Straight Selvedge', slug: 'straight-fit-selvedge-pants', price: 259.99 },
        { name: 'Relaxed Selvedge', slug: 'relaxed-fit-selvedge-pants', price: 279.99 },
        { name: 'Distressed Selvedge', slug: 'distressed-selvedge-pants', price: 289.99 },
        { name: 'Vintage Wash', slug: 'vintage-wash-pants', price: 269.99 },
        { name: 'Raw Selvedge 38', slug: 'raw-selvedge-pants-38', price: 249.99 },
        { name: 'Raw Selvedge 40', slug: 'raw-selvedge-pants-40', price: 249.99 },
        { name: 'Light Wash Selvedge', slug: 'light-wash-selvedge-pants', price: 259.99 },
        { name: 'Medium Wash Selvedge', slug: 'medium-wash-selvedge-pants', price: 259.99 },
      ]);
      console.log('Initial products seeded');
    } else {
      console.log(`Products already present (${count}) - skipping seed`);
    }
  } catch (error) {
    console.warn('MongoDB connection failed - running in offline mode:', error.message);
  }
};

startServer();