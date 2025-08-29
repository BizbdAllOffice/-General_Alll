# BetwinBD API Specifications

## Base URL
- Development: `http://localhost:5000/api`
- Production: `https://api.betwinbd.com`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Super Admin Endpoints

### Dashboard
- `GET /super-admin/dashboard` - Get platform overview statistics

### Client Management
- `GET /super-admin/clients` - List all clients with pagination
- `POST /super-admin/clients` - Create new client
- `PUT /super-admin/clients/:id` - Update client
- `DELETE /super-admin/clients/:id` - Delete client

### Product Management
- `GET /super-admin/products` - List all products
- `POST /super-admin/products` - Create new product
- `PUT /super-admin/products/:id` - Update product
- `DELETE /super-admin/products/:id` - Delete product

### User Management
- `GET /super-admin/users` - List all users with filters
- `PUT /super-admin/users/:id/status` - Update user status

### Analytics
- `GET /super-admin/analytics` - Get system-wide analytics

## Admin Endpoints

### Dashboard
- `GET /admin/dashboard` - Get client-specific dashboard

### User Management
- `GET /admin/users` - List client users
- `PUT /admin/users/:id/status` - Update user status

### Branding & Settings
- `PUT /admin/branding` - Update client branding
- `PUT /admin/settings` - Update client settings

### Product Access
- `GET /admin/products` - Get available products for client
- `PUT /admin/products/:productId/access` - Update product access

### Reports
- `GET /admin/reports` - Get client-specific reports

## User Endpoints

### Authentication
- `POST /user/register` - User registration
- `POST /user/login` - User login

### Profile
- `GET /user/profile` - Get user profile
- `PUT /user/profile` - Update profile
- `PUT /user/change-password` - Change password

### Games
- `GET /user/games` - Get available games
- `POST /user/games/start` - Start new game
- `PUT /user/games/:gameId/end` - End game session
- `GET /user/games/history` - Get game history

### Wallet
- `GET /user/wallet` - Get wallet information
- `POST /user/wallet/add-funds` - Add funds to wallet
- `POST /user/wallet/withdraw` - Withdraw funds

## Request/Response Examples

### User Registration
```json
POST /user/register
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "clientId": "client_id_here"
}

Response:
{
  "message": "Registration successful",
  "user": {
    "id": "user_id",
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user"
  },
  "token": "jwt_token_here"
}
```

### Start Game
```json
POST /user/games/start
{
  "productId": "product_id_here",
  "betAmount": 100
}

Response:
{
  "game": {
    "id": "game_id",
    "gameSessionId": "session_id",
    "betAmount": 100,
    "status": "active"
  },
  "gameUrl": "https://game-provider.com/play/session_id",
  "sessionId": "session_id"
}
```

## Error Responses

All error responses follow this format:
```json
{
  "error": "Error message description",
  "details": ["Additional error details if applicable"]
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Pagination

List endpoints support pagination with these query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

Response includes pagination metadata:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```