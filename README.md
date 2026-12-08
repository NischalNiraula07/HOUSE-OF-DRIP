# House of Drip - Project Structure Guide

A full-stack React + Express application with Apple-style carousel, dark mode support, and offline resilience.

## Project Structure

```
hod_website/
├── README.md              # Project documentation (this file)
├── package.json           # Frontend dependencies & scripts
├── vite.config.js         # Vite bundler configuration
│
├── public/                # Static assets
│   └── index.html
│
├── src/                   # Frontend source code
│   ├── main.jsx           # Application entry point
│   ├── App.jsx            # Main router and layout
│   ├── index.css          # Global styles + carousel styles
│   │
│   ├── services/          # API service layer
│   │   └── api.js         # API client (productAPI, cartAPI, siteContentAPI)
│   │
│   ├── context/           # React context providers
│   │   └── CartContext.jsx
│   │
│   ├── components/        # Reusable UI components
│   │   ├── ProductFilter.jsx
│   │   ├── Cart.jsx
│   │   └── Layout.jsx
│   │
│   └── pages/             # Page components
│       ├── Home.jsx       # Homepage with Apple-style peek carousel
│       ├── Store.jsx      # Product listing page
│       ├── Cart.jsx       # Shopping cart page
│       ├── Checkout.jsx   # Checkout page
│       ├── Product.jsx    # Product detail page
│       ├── Login.jsx      # Authentication page
│       ├── Register.jsx   # Registration page
│       └── admin/         # Admin pages
│
├── backend/               # Backend source code
│   ├── server.js          # Express server entry point
│   ├── .env               # Environment variables
│   │
│   ├── middleware/        # Express middleware
│   │   ├── auth.js
│   │   ├── requestLogger.js
│   │   └── rateLimit.js
│   │
│   ├── models/            # Mongoose models
│   │   ├── Product.js
│   │   ├── User.js
│   │   ├── Order.js
│   │   ├── SiteContent.js
│   │   └── Role.js
│   │
│   ├── routes/            # API route handlers
│   │   ├── auth.js         # Authentication routes
│   │   ├── products.js     # Product CRUD + offline fallback
│   │   ├── orders.js       # Order management
│   │   ├── categories.js   # Category management
│   │   ├── siteContent.js  # Site content with offline defaults
│   │   ├── emails.js       # Email queue system
│   │   ├── analytics.js    # Analytics endpoints
│   │   ├── experiments.js  # A/B testing framework
│   │   └── rbac.js         # Role-based access control
│   │
│   ├── utils/             # Utility functions
│   │   ├── responseHandler.js
│   │   └── validators.js
│   │
│   └── services/          # Backend services
│       └── emailService.js
│
└── data/                   # Data directory (if used)
```

## Key Features

### Frontend
- **Apple-Style Peek Carousel**: Scroll-snap navigation with opacity transitions, pagination dots, and play/pause toggle
- **Dark Mode Support**: Automatic dark/light mode with smooth transitions
- **Offline Resilience**: Default content fallback when API is unavailable
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### Backend
- **Graceful Offline Mode**: Server continues running without MongoDB
- **Fallback Data**: Default products and site content when DB unavailable
- **Rate Limiting**: Protection for auth endpoints
- **A/B Testing Framework**: Experimentation support
- **Email Queue**: Async email processing

## API Endpoints

| Endpoint | Description | Offline Fallback |
|----------|-------------|------------------|
| `GET /api/health` | Health check | Returns disconnected status |
| `GET /api/site-content` | Site settings | Default hero/about content |
| `GET /api/products` | Product listings | Default product catalog |
| `GET /api/categories` | Product categories | Default categories array |
| `GET /api/categories/active` | Active categories only | Default active categories array |
| `POST /api/auth/login` | User login | N/A |
| `POST /api/auth/register` | User registration | N/A |

## Development Scripts

```bash
# Frontend
npm run dev      # Start Vite dev server (http://localhost:3001)
npm run build    # Production build
npm run preview  # Preview production build

# Backend
cd backend
node server.js   # Start Express server (http://localhost:5001)
```

## Offline Mode

The backend gracefully handles MongoDB unavailability:
- Connection timeout: 5 seconds
- Socket timeout: 10 seconds
- All API endpoints return cached/fallback data
- Frontend has its own local fallbacks as backup

Enable offline mode when MongoDB is not running:
```bash
# MongoDB not required if unavailable
npm run dev      # Frontend still works with fallback data
node server.js   # Backend runs in offline mode
```

## Carousel Implementation

The Apple-inspired carousel on the homepage uses:
- CSS scroll-snap for smooth navigation
- `overflow-x: auto` for horizontal scrolling
- Opacity transitions based on slide position
- Drag/touch support for mobile
- Auto-advance with play/pause toggle
- Pagination dots for direct navigation

CSS classes:
- `.carousel-wrapper` - Container with padding
- `.carousel-track` - Flex container with overflow
- `.carousel-slide` - Individual slides (480px width)
- `.carousel-controls` - Dots and play/pause button

## Environment Variables

Create a `.env` file in the `backend/` directory:
```env
MONGODB_URI=mongodb://localhost:27017/hod_website
CORS_ORIGIN=http://localhost:3001,http://localhost:3002,http://localhost:3003,http://localhost:5173
PORT=5001
NODE_ENV=development
```

## Database Models

- **Product**: Items for sale with pricing, categories, ratings
- **User**: Customer accounts with role-based permissions
- **Order**: Purchase records with status tracking
- **SiteContent**: Editable site settings (hero, about, footer)
- **Role**: RBAC roles with permission definitions

## Troubleshooting

### Backend fails to connect to MongoDB
- The server will continue in offline mode
- Check if MongoDB is running: `mongod --dbpath ./data/db`
- Error: `connect ECONNREFUSED ::1:27017`

### Frontend shows blank page
1. Check browser console for errors
2. Verify backend is running: `curl http://localhost:5001/api/health`
3. Clear browser cache and hard refresh

### Carousel not working
1. Ensure CSS classes are applied correctly
2. Check for JavaScript errors in console
3. Verify scroll-snap CSS properties