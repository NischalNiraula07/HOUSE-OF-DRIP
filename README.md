# House of Drip Website

Luxury denim e-commerce website built with the MERN stack.

> **Note:** This is a placeholder implementation using the brand guidelines. Some images and product data are placeholder examples.

## Brand Guidelines

- **Primary Color:** `#510F10` (Drip Maroon)
- **Typeface:** Bodoni Moda (headlines), Poppins (body)
- **Origin:** Made in Nepal, Est. 2025
- **Tagline:** *Heritage in Every Stitch*

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite 5, React Router v6, React Helmet |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Styling | CSS with CSS variables for design tokens |

## Project Structure

```
hod-website/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components (Header, Footer, Hero, etc.)
│   │   ├── contexts/       # React Context (CartContext)
│   │   ├── pages/          # Page components (Home, Collections, About, etc.)
│   │   ├── data/           # Content/data modules (aboutContent.js)
│   │   ├── styles/         # Global styles & theme
│   │   └── main.jsx        # Entry point
│   ├── public/
│   │   ├── images/          # Images (products, placeholders)
│   │   ├── logo/           # Logo files
│   │   └── videos/         # Video assets
│   ├── index.html
│   └── package.json
│
├── server/                  # Express backend
│   ├── src/
│   │   ├── models/         # Mongoose models (Product.js, User.js)
│   │   ├── routes/         # API routes (products.js, users.js)
│   │   ├── controllers/    # Controller logic
│   │   ├── middleware/     # Custom middleware (auth, error handling)
│   │   └── seeds/          # Database seed data (seedProducts.js)
│   ├── .env                # Environment variables
│   └── package.json
│
├── HOD_logo_pack/          # Official logo files
├── House-of-Drip-Brand-Guidelines.md
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ or nvm
- MongoDB (local or Atlas)
- Git

### 1. Install Dependencies

```bash
# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 2. Configure Environment Variables

```bash
# Copy the example env file if it exists
if [ -f server/.env.example ]; then
  cp server/.env.example server/.env
fi

# Edit server/.env with your MongoDB connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hod
# PORT=5001
# CLIENT_URL=http://localhost:3000
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

### 4. Run the Development Servers

```bash
# Terminal 1: Start the server (port 5001)
cd server
npm run dev

# Terminal 2: Start the client (port 3000)
cd ../client
npm run dev
```

The site will be available at `http://localhost:3000` and the API at `http://localhost:5001/api`.

## Available Scripts

### Client

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 3000) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint code quality checks |

### Server

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server with nodemon (port 5001) |
| `npm run start` | Start server (production mode) |
| `npm run seed` | Seed database with placeholder products |

## Phase Completion Status

- [x] **Phase 1:** Monorepo scaffold, design tokens, Header, Footer, Hero, Home page
- [x] **Phase 2:** Collections page, Product model, seed data, product cards, Quick View modal
- [x] **Phase 3:** About page with storytelling sections, team grid, testimonial carousel
- [x] **Phase 4:** Responsive testing, accessibility audit, SEO optimization

## Placeholder Assets

Place the following files in their respective directories:

- **Logos:** `/client/public/logo/` (use files from `HOD_logo_pack/`)
- **Images:** `/client/public/images/hero-bg-placeholder.svg`, `/client/public/images/about/`
- **Videos:** `/client/public/videos/hero-loop.mp4`

### Images Currently Needed (Placeholder Status)

- `hero-bg-placeholder.svg` - Hero background texture
- `hero-poster.svg` - Hero video poster image
- `/images/about/hero-denim.jpg` - About page hero
- `/images/about/loom-*.jpg` - Loom carousel images
- `/images/about/weaving-*.jpg` - Weaving process images
- `/images/about/rivets-*.jpg` - Rivet detail images
- `/images/about/leather-patch-*.jpg` - Leather patch images
- `/images/about/*.jpg` - Craft gallery images
- `/images/about/team-placeholder.jpg` - Team member placeholder
- `/images/products/default-placeholder.svg` - Product image fallback

All images marked with `[PLACEHOLDER]` in aboutContent.js need real assets.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products (supports filtering, sorting, pagination) |
| GET | `/api/products/:id` | Get product by ID |
| GET | `/api/products/slug/:slug` | Get product by slug |

### Query Parameters

```
GET /api/products?
  category=pants&
  color=Indigo&
  size=30&
  inStock=true&
  sortBy=price&
  sortOrder=asc|desc&
  page=1&
  limit=12
```

## Design Tokens

All design values are defined in `client/src/styles/theme.css`:

- **Colors:** `--color-drip-maroon`, `--color-white`, `--color-cream`, `--color-ink`, `--color-sepia`
- **Typography:** `--font-display` (Bodoni Moda), `--font-body` (Poppins), `--font-size-*`
- **Spacing:** `--spacing-1` through `--spacing-12` (multiples of 4px)
- **Radius:** `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-full`
- **Transitions:** `--transition-fast` (150ms), `--transition-medium` (250ms), `--transition-slow` (400ms)

## Accessibility Features

- Semantic HTML5 structure (`<header>`, `<main>`, `<nav>`, `<footer>`)
- Single `<h1>` per page with logical heading hierarchy (`<h1>` → `<h2>` → `<h3>`)
- Keyboard focus states with `:focus-visible`
- ARIA labels for icons and decorative elements
- Accessible FAQ accordion with `aria-expanded`, `aria-controls`
- Reduced motion support via `prefers-reduced-motion` media query
- Skip-link ready (add to Header if needed)
- Alt text for all images

## Responsive Breakpoints

| Viewport | Description | Key Adjustments |
|----------|-------------|-----------------|
| 390px | Mobile (xs) | Single column, compact spacing |
| 768px | Tablet (md) | Grid columns adjust, mobile menu active |
| 1440px | Desktop (xl) | Full-width layout, multi-column grids |

## Performance Features

- CSS transitions use `transform` and `opacity` for 60fps animations
- `aspect-ratio` used to prevent Cumulative Layout Shift (CLS)
- Lazy loading for images below the fold
- IntersectionObserver for scroll-triggered animations
- Prefetching enabled via Vite

## Assumptions & Placeholders

### Content Placeholders
- All team member names, roles, bios, and images are `[PLACEHOLDER]`
- Testimonial quotes and authors are `[PLACEHOLDER]`
- FAQ answers contain `[PLACEHOLDER]` for actual content
- Product data in MongoDB is seeded placeholder data

### Media Placeholders
- Hero background image: `/images/hero-bg-placeholder.svg`
- About page images: `/images/about/*.jpg`
- Product default image: `/images/products/default-placeholder.svg`

### Technical Assumptions
- MongoDB connection string needs to be configured in `.env`
- Video source `/videos/hero-loop.mp4` needs to be added
- Social media links point to example Instagram handle
- No user authentication required (Phase 1-3 scope)

## License

This is a brand project for House of Drip. All brand assets are proprietary.# HOUSE-OF-DRIP
