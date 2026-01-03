const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

// Load environment variables
dotenv.config();

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod_website';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

const sampleProducts = [
  {
    name: 'Classic Blue Denim',
    description: 'Premium quality blue denim jeans with a classic fit. Perfect for everyday wear.',
    price: 79.99,
    category: 'jeans',
    image: '👖',
    rating: 4.8,
    reviews: 145,
    stock: 50,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blue', 'Black', 'White'],
    featured: true
  },
  {
    name: 'Dark Indigo Jeans',
    description: 'Dark indigo denim with a slim fit design. Modern and stylish.',
    price: 89.99,
    category: 'jeans',
    image: '👖',
    rating: 4.5,
    reviews: 98,
    stock: 45,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Indigo', 'Black'],
    featured: false
  },
  {
    name: 'Slim Fit Denim',
    description: 'Comfortable slim fit jeans with stretch fabric for all-day comfort.',
    price: 84.99,
    category: 'jeans',
    image: '👖',
    rating: 4.9,
    reviews: 234,
    stock: 60,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Blue', 'Black'],
    featured: true
  },
  {
    name: 'Premium Denim Jacket',
    description: 'Timeless denim jacket with a classic silhouette. Great layering piece.',
    price: 129.99,
    category: 'jackets',
    image: '🧥',
    rating: 5.0,
    reviews: 187,
    stock: 35,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Blue', 'Black', 'White'],
    featured: true
  },
  {
    name: 'Light Wash Jeans',
    description: 'Light wash denim for a casual, relaxed look. Perfect for spring and summer.',
    price: 74.99,
    category: 'jeans',
    image: '👖',
    rating: 4.4,
    reviews: 76,
    stock: 40,
    sizes: ['M', 'L', 'XL'],
    colors: ['Light Blue', 'Gray'],
    featured: false
  },
  {
    name: 'Black Denim Jeans',
    description: 'Versatile black denim that pairs well with any outfit.',
    price: 82.99,
    category: 'jeans',
    image: '👖',
    rating: 4.7,
    reviews: 156,
    stock: 55,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Black'],
    featured: false
  },
  {
    name: 'Raw Denim',
    description: 'Raw denim that develops unique color variations over time. For denim enthusiasts.',
    price: 99.99,
    category: 'jeans',
    image: '👖',
    rating: 4.8,
    reviews: 89,
    stock: 30,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Raw Blue'],
    featured: false
  },
  {
    name: 'Distressed Denim',
    description: 'Trendy distressed denim jacket with edgy styling.',
    price: 94.99,
    category: 'jackets',
    image: '🧥',
    rating: 4.6,
    reviews: 142,
    stock: 28,
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['Blue', 'Black'],
    featured: false
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert sample products
    const createdProducts = await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully seeded ${createdProducts.length} products`);

    // Display sample data
    console.log('\n📦 Sample Products Added:');
    createdProducts.forEach((product, index) => {
      console.log(`  ${index + 1}. ${product.name} - $${product.price}`);
    });

    console.log('\n✨ Database seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
