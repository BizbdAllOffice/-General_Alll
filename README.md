# BetwinBD Platform

A comprehensive multi-tenant betting platform with separate admin panels and user interfaces, designed for scalability and customization.

## 🏗️ Architecture

### Backend
- **Node.js/Express** API with JWT authentication
- **MongoDB** for data persistence
- **Role-based access control** (Super Admin, Admin, User)
- **Multi-tenant architecture** with client isolation
- **External game API integration**
- **Email service** for notifications

### Frontend Applications
1. **Super Admin Panel** (Port 3000) - Platform management
2. **Admin Panel** (Port 3001) - Client-specific administration  
3. **User Panel** (Port 3002) - End-user gaming interface

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6.0+
- npm or yarn

### Installation

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd betwinbd-platform
npm install
```

2. **Set up environment variables**
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

3. **Start MongoDB**
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:6.0

# Or use local MongoDB installation
mongod
```

4. **Start all services**
```bash
# From root directory
npm run dev
```

This will start:
- Backend API on http://localhost:5000
- Super Admin Panel on http://localhost:3000
- Admin Panel on http://localhost:3001
- User Panel on http://localhost:3002

## 📱 Application Features

### Super Admin Panel
- **Client Management**: Create and manage betting platform clients
- **Product Catalog**: Manage available games and betting products
- **User Oversight**: Monitor all users across all clients
- **System Analytics**: Platform-wide performance metrics
- **Revenue Tracking**: Cross-client financial reporting

### Admin Panel
- **Brand Customization**: Logo, colors, and theme configuration
- **User Management**: Client-specific user administration
- **Product Access**: Enable/disable games for their platform
- **Revenue Reports**: Client-specific financial analytics
- **Settings Management**: Configure betting limits and rules

### User Panel
- **Game Library**: Browse and play available games
- **Wallet System**: Deposit, withdraw, and track balance
- **Game History**: View past games and winnings
- **Profile Management**: Update personal information
- **Real-time Gaming**: Live game sessions with external providers

## 🔐 Security Features

- **JWT Authentication** with secure token management
- **Role-based permissions** with client data isolation
- **Password encryption** using bcrypt
- **Rate limiting** to prevent abuse
- **Input validation** and sanitization
- **CORS configuration** for cross-origin security

## 🎮 Game Integration

The platform integrates with external game providers through a standardized API:

- **Session Management**: Create and track game sessions
- **Real-time Updates**: Live game state synchronization  
- **Result Validation**: Secure win/loss verification
- **Multi-provider Support**: Extensible provider architecture

## 💰 Financial System

- **Multi-currency Support**: Configurable currency per client
- **Wallet Management**: Secure balance tracking
- **Transaction History**: Detailed financial records
- **Betting Limits**: Configurable min/max bet amounts
- **Revenue Tracking**: Real-time profit/loss calculations

## 🛠️ Development

### Project Structure
```
betwinbd-platform/
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/         # Database schemas
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   └── middleware/     # Auth & validation
├── frontend/
│   ├── super-admin-panel/  # React admin interface
│   ├── admin-panel/        # React client admin
│   └── user-panel/         # React user interface
├── shared/                 # Common utilities
└── docs/                   # Documentation
```

### Available Scripts

```bash
# Development
npm run dev                 # Start all services
npm run dev:backend        # Backend only
npm run dev:super-admin    # Super admin panel only
npm run dev:admin          # Admin panel only
npm run dev:user           # User panel only

# Production
npm run build              # Build all applications
npm run start              # Start production servers

# Testing
npm test                   # Run backend tests
```

### API Documentation

Detailed API specifications are available in `docs/api-specs.md`.

## 🚀 Deployment

### Production Deployment

1. **Configure environment variables** for production
2. **Set up MongoDB** with proper security
3. **Configure SSL certificates** for all domains
4. **Deploy using Docker Compose** or container orchestration
5. **Set up monitoring** and logging

See `docs/deployment.md` for detailed deployment instructions.

### Environment URLs

- **Super Admin**: https://super-admin.betwinbd.com
- **Admin Panel**: https://admin.betwinbd.com  
- **User Panel**: https://app.betwinbd.com
- **API**: https://api.betwinbd.com

## 📊 Monitoring

- **Application Health**: `/health` endpoint for status checks
- **Error Tracking**: Comprehensive error logging
- **Performance Metrics**: Response time and throughput monitoring
- **Business Analytics**: Revenue and user engagement tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For technical support or questions:
- Email: support@betwinbd.com
- Documentation: See `/docs` directory
- Issues: Use the GitHub issue tracker