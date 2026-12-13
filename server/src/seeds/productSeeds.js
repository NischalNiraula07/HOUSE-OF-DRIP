import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from '../models/Product.js';

dotenv.config();

const seedProducts = [
  { name: 'Raw Selvedge 16 oz', slug: 'raw-selvedge-pants', description: 'Untreated 16 oz Nepalese selvedge denim shaped into a precise regular fit. It softens and fades with every wear.', price: 249.99, salePrice: 199.99, images: [{ url: '/products/1.jpg', alt: 'Raw Selvedge 16 oz front view' }, { url: '/products/2.jpg', alt: 'Raw Selvedge 16 oz detail view' }], category: 'pants', color: 'Indigo', size: '30', inStock: true, stockCount: 18, sku: 'HOD-RSP-30-IND', origin: 'NEPAL', material: '100% COTTON 16 oz selvedge denim', weight: '16 oz', fit: 'Regular', featured: true },
  { name: 'Washed Selvedge', slug: 'washed-selvedge-pants', description: 'A broken-in medium wash with a soft hand and subtle tonal fading. Built for immediate comfort without losing structure.', price: 229.99, images: [{ url: '/products/3.jpg', alt: 'Washed Selvedge front view' }], category: 'pants', color: 'Indigo', size: '28', inStock: true, stockCount: 12, sku: 'HOD-WSP-28-IND', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '14 oz', fit: 'Regular' },
  { name: 'Black Selvedge', slug: 'black-selvedge-pants', description: 'Black denim with a clean surface, reinforced hardware and a structured 14 oz hand.', price: 259.99, images: [{ url: '/products/4.jpg', alt: 'Black Selvedge front view' }], category: 'pants', color: 'Black', size: '30', inStock: true, stockCount: 10, sku: 'HOD-BSP-30-BLK', origin: 'NEPAL', material: '100% COTTON 14 oz selvedge denim', weight: '14 oz', fit: 'Slim' },
  { name: 'Slim Selvedge', slug: 'slim-fit-selvedge-pants', description: 'A streamlined tapered profile with room through the seat and a deliberate narrow hem.', price: 269.99, salePrice: 219.99, images: [{ url: '/products/5.jpg', alt: 'Slim Selvedge front view' }], category: 'pants', color: 'Indigo', size: '32', inStock: true, stockCount: 16, sku: 'HOD-SFP-32-IND', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '16 oz', fit: 'Slim', featured: true },
  { name: 'Straight Selvedge', slug: 'straight-fit-selvedge-pants', description: 'A timeless straight-leg cut balancing an easy rise, balanced thigh and clean hem.', price: 259.99, images: [{ url: '/products/6.jpg', alt: 'Straight Selvedge front view' }], category: 'pants', color: 'Indigo', size: '34', inStock: true, stockCount: 14, sku: 'HOD-SFP-34-IND', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '16 oz', fit: 'Straight' },
  { name: 'Relaxed Selvedge', slug: 'relaxed-fit-selvedge-pants', description: 'A roomy everyday silhouette with generous movement and heavyweight selvedge construction.', price: 279.99, images: [{ url: '/products/7.jpg', alt: 'Relaxed Selvedge front view' }], category: 'pants', color: 'Dark Blue', size: '36', inStock: true, stockCount: 9, sku: 'HOD-RFP-36-DBL', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '16 oz', fit: 'Relaxed' },
  { name: 'Distressed Selvedge', slug: 'distressed-selvedge-pants', description: 'Indigo selvedge denim with restrained knee abrasion and hand-finished wear marks.', price: 289.99, salePrice: 239.99, images: [{ url: '/products/8.jpg', alt: 'Distressed Selvedge front view' }], category: 'pants', color: 'Indigo', size: '32', inStock: true, stockCount: 8, sku: 'HOD-DSP-32-IND', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '15 oz', fit: 'Straight' },
  { name: 'Vintage Wash', slug: 'vintage-wash-pants', description: 'Medium-indigo denim treated for a lived-in, vintage character with a structured core.', price: 269.99, images: [{ url: '/products/9.jpg', alt: 'Vintage Wash front view' }], category: 'pants', color: 'Medium Wash', size: '30', inStock: true, stockCount: 11, sku: 'HOD-VWP-30-MED', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '14 oz', fit: 'Regular' },
  { name: 'Raw Selvedge 38', slug: 'raw-selvedge-pants-38', description: 'Raw indigo 16 oz denim offered in a 38-inch waist with a regular, full-length profile.', price: 249.99, images: [{ url: '/products/10.jpg', alt: 'Raw Selvedge size 38 front view' }], category: 'pants', color: 'Indigo', size: '38', inStock: false, stockCount: 0, sku: 'HOD-RSP-38-IND', origin: 'NEPAL', material: '100% COTTON 16 oz selvedge denim', weight: '16 oz', fit: 'Regular' },
  { name: 'Raw Selvedge 40', slug: 'raw-selvedge-pants-40', description: 'Raw indigo 16 oz denim offered in a 40-inch waist for a substantial, structured wear.', price: 249.99, images: [{ url: '/products/10.jpg', alt: 'Raw Selvedge size 40 front view' }], category: 'pants', color: 'Indigo', size: '40', inStock: true, stockCount: 6, sku: 'HOD-RSP-40-IND', origin: 'NEPAL', material: '100% COTTON 16 oz selvedge denim', weight: '16 oz', fit: 'Regular' },
  { name: 'Light Wash Selvedge', slug: 'light-wash-selvedge-pants', description: 'Light-washed selvedge denim with a soft surface and bright indigo undertone.', price: 259.99, images: [{ url: '/products/ElevenLabs_image_gpt-image-2-5-sunburst_Ghost mannequin_2026-12-12T16_54_18.png', alt: 'Light Wash Selvedge front view' }], category: 'pants', color: 'Light Wash', size: '32', inStock: true, stockCount: 13, sku: 'HOD-LWP-32-LGT', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '14 oz', fit: 'Straight' },
  { name: 'Medium Wash Selvedge', slug: 'medium-wash-selvedge-pants', description: 'A versatile medium wash with balanced contrast and an understated everyday silhouette.', price: 259.99, images: [{ url: '/products/1.jpg', alt: 'Medium Wash Selvedge front view' }], category: 'pants', color: 'Medium Wash', size: '34', inStock: true, stockCount: 15, sku: 'HOD-MWP-34-MED', origin: 'NEPAL', material: '100% COTTON selvedge denim', weight: '14 oz', fit: 'Regular' }
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hod';
    await mongoose.connect(mongoUri);
    await Product.deleteMany({});
    await Product.insertMany(seedProducts);
    await mongoose.connection.close();
    console.log(`Seeded ${seedProducts.length} House of Drip products`);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exitCode = 1;
  }
};

seedDatabase();