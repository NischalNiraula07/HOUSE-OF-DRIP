# HOD E-Commerce Platform - Deployment Configuration

## Environment Setup

```bash
# Production environment variables
NODE_ENV=production
PORT=5001
MONGODB_URI=mongodb+srv://[user]:[pass]@[cluster].mongodb.net/hod_website?retryWrites=true&w=majority
JWT_SECRET=[generate-strong-secret-key]
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=[email@gmail.com]
SMTP_PASS=[app-specific-password]
STRIPE_SECRET_KEY=[stripe-secret-key]
STRIPE_PUBLISHABLE_KEY=[stripe-publishable-key]
```

## Deployment Checklist

- [ ] Database setup and migration
- [ ] Environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Monitoring and logging setup
- [ ] Backup strategy implemented
- [ ] CDN configured for static assets
- [ ] Domain DNS records updated
- [ ] SSL certificate auto-renewal configured
- [ ] Nginx/Apache reverse proxy configured
- [ ] PM2 or systemd service setup
- [ ] Health check endpoints verified
- [ ] Error tracking configured (Sentry)
- [ ] Analytics setup (Google Analytics)
- [ ] Email service verified
- [ ] Payment processing verified
- [ ] Rate limiting configured
- [ ] DDoS protection enabled
- [ ] Security headers configured
- [ ] CORS properly configured
- [ ] Database backup tested
- [ ] Disaster recovery plan documented
- [ ] Load balancing configured
- [ ] Cache strategy implemented
- [ ] Database indexing optimized

## Deployment Platforms

### Option 1: Heroku
```bash
heroku login
heroku create hod-website
git push heroku main
heroku config:set NODE_ENV=production
heroku logs --tail
```

### Option 2: AWS
- EC2 instance (Node.js)
- RDS (MongoDB Atlas)
- S3 (Static assets)
- CloudFront (CDN)
- Route 53 (DNS)

### Option 3: DigitalOcean
```bash
doctl compute droplet create hod-app \
  --image ubuntu-22-04-x64 \
  --size s-2vcpu-2gb \
  --region nyc3
```

### Option 4: Vercel (Frontend) + Railway (Backend)
- Frontend: Vercel
- Backend: Railway.app
- Database: MongoDB Atlas

## Docker Deployment

### Dockerfile (Frontend)
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Dockerfile (Backend)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5001
CMD ["node", "server.js"]
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      VITE_API_URL=http://backend:5001
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "5001:5001"
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://mongo:27017/hod_website
    depends_on:
      - mongo

  mongo:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

## CI/CD Pipeline (GitHub Actions)

### .github/workflows/deploy.yml
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: ./test-all.sh
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          # Add deployment script
          bash deploy.sh
```

## Performance Optimization

### Caching Headers
```nginx
# Static assets (1 year)
location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2)$ {
  expires 1y;
  add_header Cache-Control "public, immutable";
}

# HTML files (1 hour)
location ~* \.html$ {
  expires 1h;
  add_header Cache-Control "public, must-revalidate";
}
```

### Gzip Compression
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss;
gzip_min_length 1024;
gzip_comp_level 6;
```

## Monitoring & Logging

### PM2 Ecosystem File
```javascript
module.exports = {
  apps: [
    {
      name: 'hod-backend',
      script: './backend/server.js',
      instances: 4,
      exec_mode: 'cluster',
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      env: {
        NODE_ENV: 'production'
      },
      max_memory_restart: '1G'
    }
  ]
};
```

### Monitoring Services
- **Uptime:** StatusPage.io
- **Error Tracking:** Sentry
- **Analytics:** Google Analytics, Mixpanel
- **Performance:** New Relic, Datadog
- **Logs:** ELK Stack, LogRocket

## Security Hardening

### HTTPS/TLS
```bash
# Using Let's Encrypt with Certbot
sudo certbot certonly --nginx -d hod-website.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

### Security Headers
```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self';" always;
```

## Database

### MongoDB Atlas Setup
1. Create cluster
2. Configure backups (daily)
3. Set up monitoring
4. Configure IP whitelist
5. Enable encryption at rest

### Database Maintenance
```bash
# Backup
mongodump --uri="mongodb+srv://..." --out=backup

# Restore
mongorestore backup --uri="mongodb+srv://..."

# Index optimization
db.products.createIndex({name: 'text', description: 'text'})
```

## Rollback Strategy

```bash
# Quick rollback
git revert HEAD
git push origin main

# Database rollback
mongorestore backup --uri="mongodb+srv://..."
```

## Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 100 https://hod-website.com/api/products

# Using wrk
wrk -t12 -c400 -d30s https://hod-website.com/api/products
```

## Disaster Recovery Plan

1. **RTO (Recovery Time Objective):** 1 hour
2. **RPO (Recovery Point Objective):** 15 minutes
3. **Backup Frequency:** Every 6 hours
4. **Test Frequency:** Monthly
5. **Documentation:** Maintained in Google Drive

## Post-Deployment Verification

- [ ] Health checks passing
- [ ] API endpoints responding
- [ ] Database connectivity confirmed
- [ ] SSL certificate valid
- [ ] Email notifications working
- [ ] Payment processing operational
- [ ] Analytics tracking firing
- [ ] Error logging functioning
- [ ] Performance metrics normal
- [ ] No errors in logs

## Deployment Timeline

| Phase | Duration | Owner |
|-------|----------|-------|
| Pre-deployment checks | 30 min | DevOps |
| Database migration | 15 min | DBA |
| Deployment | 15 min | DevOps |
| Smoke tests | 10 min | QA |
| Rollback ready | 5 min | On-call |
| **Total** | **75 min** | **Team** |

## Contact & Escalation

- **On-call:** [Contact info]
- **Escalation:** [Escalation path]
- **Emergency:** [Emergency contact]
