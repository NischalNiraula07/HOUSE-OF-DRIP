import mongoose from 'mongoose';

/**
 * Site Settings Schema for admin-manageable site-wide content
 * Includes hero video, home section content, and media URLs
 */
const siteSettingsSchema = new mongoose.Schema({
  // Hero section
  hero: {
    video: { type: String, default: null },
    poster: { type: String, default: null },
    badgeText: { type: String, default: 'Est. 2025 • Nepalese Selvedge' },
    headlineMain: { type: String, default: 'Heritage.' },
    headlineAccent: { type: String, default: 'Raw ' },
    tagline: { type: String, default: 'Heritage in Every Stitch' },
  },
  // About section
  about: {
    heroTitle: { type: String, default: 'House of Drip' },
    heroSubtitle: { type: String, default: 'Raw Nepalese selvedge denim woven with heritage precision' },
    proofPoint: { type: String, default: 'MADE IN NEPAL • EST. 2025' },
  },
  // Home section
  home: {
    eyebrow: { type: String, default: 'COLLECTION 01 · MADE IN NEPAL · EST. 2025' },
    headline: { type: String, default: 'Raw denim. Refined edge.' },
    copy: { type: String, default: 'Heritage in every stitch. Raw Nepalese selvedge made for the miles ahead.' },
    cta: { type: String, default: 'EXPLORE THE COLLECTION' },
    ctaLink: { type: String, default: '/collections' },
  },
  // Footer section
  footer: {
    tagline: { type: String, default: 'MADE IN NEPAL · EST. 2025' },
    copyright: { type: String, default: '© 2026 House of Drip' },
    instagram: { type: String, default: '' },
  },
  // Media carousel for About page
  carouselSlides: [{
    image: { type: String },
    alt: { type: String },
    eyebrow: { type: String },
    headline: { type: String },
    caption: { type: String },
    notes: { type: String },
    fitMode: { type: String, enum: ['adapt', 'fixed'], default: 'adapt' },
    fixedRatio: { type: String, default: '4 / 5' },
    scrim: { type: Number, default: 35, min: 0, max: 70 },
  }],
  // Craft gallery for About page
  craftGallery: [{ image: { type: String }, alt: { type: String } }],
  // Team members
  teamMembers: [{ name: { type: String }, role: { type: String }, bio: { type: String }, image: { type: String } }],
  // Testimonials
  testimonials: [{ quote: { type: String }, author: { type: String }, rating: { type: Number, default: 5 } }],
  // FAQs
  faqs: [{ question: { type: String }, answer: { type: String } }],
  // Publishing status
  publishing: { status: { type: String, enum: ['draft', 'published'], default: 'draft' }, publishedAt: { type: Date, default: null } },
  // Update timestamp
  updatedAt: { type: Date, default: Date.now },
});

siteSettingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const SiteSettings = mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
export default SiteSettings;