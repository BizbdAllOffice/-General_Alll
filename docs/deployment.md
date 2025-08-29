# BetwinBD Platform Deployment Guide

## Prerequisites

### System Requirements
- Node.js 18+ 
- MongoDB 6.0+
- Redis (for session storage)
- SSL certificates
- Domain names configured

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/betwinbd_prod
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRE=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=noreply@betwinbd.com
EMAIL_PASS=your-app-password

# Game API
GAME_API_URL=https://api.gameservice.com
GAME_API_KEY=your-production-game-api-key

# Frontend URLs
SUPER_ADMIN_URL=https://super-admin.betwinbd.com
ADMIN_URL=https://admin.betwinbd.com
USER_URL=https://app.betwinbd.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Docker Deployment

### Backend Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY src/ ./src/

EXPOSE 5000

CMD ["npm", "start"]
```

### Frontend Dockerfile (for each panel)
```dockerfile
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
```

### Docker Compose
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"

  backend:
    build: ./backend
    restart: always
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/betwinbd?authSource=admin
    depends_on:
      - mongodb
    ports:
      - "5000:5000"

  super-admin:
    build: ./frontend/super-admin-panel
    restart: always
    ports:
      - "3000:80"

  admin-panel:
    build: ./frontend/admin-panel
    restart: always
    ports:
      - "3001:80"

  user-panel:
    build: ./frontend/user-panel
    restart: always
    ports:
      - "3002:80"

volumes:
  mongodb_data:
```

## Production Deployment Steps

### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. SSL Setup with Let's Encrypt
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificates
sudo certbot --nginx -d super-admin.betwinbd.com
sudo certbot --nginx -d admin.betwinbd.com
sudo certbot --nginx -d app.betwinbd.com
sudo certbot --nginx -d api.betwinbd.com
```

### 3. Nginx Configuration
```nginx
# /etc/nginx/sites-available/betwinbd
server {
    listen 443 ssl http2;
    server_name api.betwinbd.com;
    
    ssl_certificate /etc/letsencrypt/live/api.betwinbd.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.betwinbd.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 443 ssl http2;
    server_name super-admin.betwinbd.com;
    
    ssl_certificate /etc/letsencrypt/live/super-admin.betwinbd.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/super-admin.betwinbd.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 4. Database Setup
```bash
# Create production database
docker exec -it mongodb_container mongo admin

# Create application database and user
use betwinbd_prod
db.createUser({
  user: "betwinbd_user",
  pwd: "secure_password",
  roles: [{ role: "readWrite", db: "betwinbd_prod" }]
})
```

### 5. Application Deployment
```bash
# Clone repository
git clone https://github.com/your-org/betwinbd-platform.git
cd betwinbd-platform

# Set up environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with production values

# Build and start services
docker-compose up -d --build

# Verify deployment
docker-compose ps
docker-compose logs -f
```

## Monitoring Setup

### Application Monitoring
```bash
# Install PM2 for process management
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start src/server.js --name "betwinbd-api"

# Setup PM2 startup
pm2 startup
pm2 save
```

### Log Management
```bash
# Configure log rotation
sudo nano /etc/logrotate.d/betwinbd

# Add log rotation configuration
/var/log/betwinbd/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload nginx
    endscript
}
```

## Backup Strategy

### Database Backup
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --host localhost --port 27017 --db betwinbd_prod --out /backups/mongodb_$DATE

# Compress backup
tar -czf /backups/mongodb_$DATE.tar.gz /backups/mongodb_$DATE
rm -rf /backups/mongodb_$DATE

# Keep only last 30 days
find /backups -name "mongodb_*.tar.gz" -mtime +30 -delete
```

### Application Backup
```bash
# Backup application files
rsync -av --exclude node_modules /opt/betwinbd/ /backups/app_$(date +%Y%m%d)/
```

## Health Checks

### API Health Check
```bash
curl -f http://localhost:5000/health || exit 1
```

### Database Health Check
```bash
mongo --eval "db.adminCommand('ping')" || exit 1
```

## Scaling Considerations

### Load Balancing
- Use Nginx upstream for API load balancing
- Implement session affinity for WebSocket connections
- Configure health checks for upstream servers

### Database Scaling
- Implement MongoDB replica sets
- Consider sharding for large datasets
- Use read replicas for analytics queries

### Caching Strategy
- Redis for session storage
- CDN for static assets
- Application-level caching for frequently accessed data

## Security Checklist

- [ ] SSL certificates installed and configured
- [ ] Firewall rules configured
- [ ] Database access restricted
- [ ] Environment variables secured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Security headers implemented
- [ ] Regular security updates scheduled