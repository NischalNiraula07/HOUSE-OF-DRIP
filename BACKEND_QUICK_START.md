# Quick Start Guide - Backend

## Running the Backend Server

### Prerequisites
- Node.js installed
- MongoDB running (local or MongoDB Atlas account)

### Steps

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies (if not already done):**
   ```bash
   npm install
   ```

3. **Update .env file:**
   - Set `MONGODB_URI` to your MongoDB connection string
   - Adjust `PORT` if needed (default: 5000)
   - Keep other defaults or customize

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   
   Or for production:
   ```bash
   npm start
   ```

5. **Verify server is running:**
   - Visit: http://localhost:5000
   - Should see API welcome message
   - Check: http://localhost:5000/api/health

### Development vs Production

**Development** (with auto-reload):
```bash
npm run dev
```

**Production** (static):
```bash
npm start
```

### Environment Configuration

The `.env` file contains:
```env
PORT=5000                                    # Server port
NODE_ENV=development                         # Environment mode
MONGODB_URI=mongodb://localhost:27017/...   # Database URL
JWT_SECRET=your_jwt_secret_key              # JWT signing key
JWT_EXPIRE=7d                               # Token expiration
CORS_ORIGIN=http://localhost:3000           # Frontend URL
```

### MongoDB Connection

**Local MongoDB:**
```
mongodb://localhost:27017/hod_website
```

**MongoDB Atlas (Cloud):**
```
mongodb+srv://username:password@cluster.mongodb.net/hod_website
```

### Testing the API

Use curl or Postman:

```bash
# Health check
curl http://localhost:5000/api/health

# Get all products
curl http://localhost:5000/api/products

# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"123456","confirmPassword":"123456"}'

# Login user
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"123456"}'
```

### Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check connection string in .env
- Verify network access if using Atlas

**Port Already in Use:**
- Change PORT in .env
- Or kill process: `lsof -ti:5000 | xargs kill -9`

**CORS Error:**
- Update CORS_ORIGIN in .env
- Ensure frontend URL matches

---

**Next:** Set up MongoDB and configure database!
