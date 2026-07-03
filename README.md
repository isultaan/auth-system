# Production-Ready Authentication System

A comprehensive backend authentication system built with Node.js, Express, TypeScript, and PostgreSQL, featuring JWT authentication, OAuth integration, email verification, password reset, RBAC, and 2FA.

## Features

✅ **User Authentication**
- User registration and login
- Email verification
- Password reset functionality
- Refresh token rotation

✅ **OAuth Integration**
- Google OAuth 2.0
- GitHub OAuth 2.0

✅ **Security**
- JWT-based access tokens with expiration
- Refresh token management
- Password hashing with bcrypt
- CORS protection
- Helmet security headers
- Input validation with express-validator

✅ **Two-Factor Authentication (2FA)**
- TOTP-based 2FA setup
- Backup codes generation
- 2FA verification

✅ **Role-Based Access Control (RBAC)**
- Admin, Moderator, and User roles
- Permission-based access control
- Middleware for role enforcement

✅ **Email Services**
- Email verification
- Password reset emails
- 2FA code delivery
- Welcome emails

✅ **Database**
- PostgreSQL with TypeORM
- Automatic migrations
- Database seeding
- Relationship management

✅ **Testing & Documentation**
- Jest unit tests
- Comprehensive API documentation
- Swagger-style endpoint listing

✅ **DevOps**
- Docker support
- Docker Compose for local development
- Environment configuration

## Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

## Installation

### 1. Clone and Setup

```bash
cd prototype
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and update with your values:

```bash
cp .env.example .env
```

**Critical variables to set:**
- `DB_*` - PostgreSQL connection details
- `JWT_SECRET` - Generate a strong secret
- `JWT_REFRESH_SECRET` - Generate another strong secret
- `SMTP_*` - Email service credentials
- `GOOGLE_CLIENT_*` - Google OAuth credentials
- `GITHUB_CLIENT_*` - GitHub OAuth credentials

### 3. Database Setup

```bash
npm run migration:run
npm run seed
```

Or use Docker Compose:

```bash
docker-compose up
```

## Project Structure

```
src/
├── config/          # Configuration files (database, OAuth)
├── entities/        # TypeORM entities
├── controllers/     # Request handlers
├── services/        # Business logic
├── routes/          # API routes
├── middlewares/     # Express middlewares
├── utils/           # Utility functions and validators
├── seeds/           # Database seeding
└── migrations/      # Database migrations

tests/              # Test files
docker/             # Docker configuration
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | User login | ❌ |
| POST | `/api/auth/logout` | User logout | ✅ |
| POST | `/api/auth/verify-email` | Verify email address | ❌ |
| POST | `/api/auth/request-password-reset` | Request password reset | ❌ |
| POST | `/api/auth/reset-password` | Reset password | ❌ |
| POST | `/api/auth/refresh-token` | Refresh access token | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |

### Two-Factor Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/2fa/setup` | Initialize 2FA | ✅ |
| POST | `/api/auth/2fa/enable` | Enable 2FA | ✅ |
| POST | `/api/auth/2fa/verify` | Verify 2FA token | ❌ |

### OAuth

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/oauth/google` | Google OAuth login |
| GET | `/api/auth/oauth/google/callback` | Google OAuth callback |
| GET | `/api/auth/oauth/github` | GitHub OAuth login |
| GET | `/api/auth/oauth/github/callback` | GitHub OAuth callback |

### User Management

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get user profile | ✅ |
| PUT | `/api/users/profile` | Update user profile | ✅ |
| DELETE | `/api/users/account` | Delete account | ✅ |

## Usage Examples

### Register

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

### Access Protected Route

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer {accessToken}"
```

## Development

### Run Development Server

```bash
npm run dev
```

The server will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

### Run Tests

```bash
npm test
npm run test:watch
npm run test:coverage
```

### Database Migrations

```bash
# Generate migration
npm run migration:generate -- src/migrations/MigrationName

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Docker Setup

### Using Docker Compose (Recommended for Development)

```bash
docker-compose up
```

This will:
- Create a PostgreSQL container
- Create the app container
- Run migrations and seed data automatically

### Build Docker Image

```bash
docker build -t auth-backend .
docker run -p 3000:3000 --env-file .env auth-backend
```

## Authentication Flow

### JWT Authentication

1. User logs in with email/password
2. Server returns `accessToken` (15m expiry) and `refreshToken` (7d expiry)
3. Client uses `accessToken` in `Authorization: Bearer {token}` header
4. When `accessToken` expires, use `refreshToken` to get a new one
5. Server revokes `refreshToken` on logout

### OAuth Flow

1. Redirect user to `/api/auth/oauth/{provider}`
2. Provider redirects back to callback URL
3. Server creates/updates user and returns tokens
4. Client is redirected with tokens in URL params

### 2FA Flow

1. User calls `/api/auth/2fa/setup` (protected)
2. Server returns secret and QR code
3. User scans QR code with authenticator app
4. User calls `/api/auth/2fa/enable` with 6-digit OTP
5. Server generates and returns backup codes
6. On login, user must verify with OTP from authenticator app

## Password Requirements

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (!@#$%^&*)

## Security Considerations

### Implemented

✅ Password hashing with bcrypt (10 rounds)
✅ JWT with expiration
✅ Refresh token rotation
✅ HTTPS support in production
✅ CORS configuration
✅ Helmet security headers
✅ Input validation and sanitization
✅ SQL injection prevention (TypeORM)
✅ XSS protection

### Recommendations for Production

1. **SSL/TLS**: Use HTTPS in production
2. **Rate Limiting**: Add rate limiting middleware
3. **Logging**: Implement comprehensive logging
4. **Monitoring**: Set up error tracking (Sentry, etc.)
5. **Secrets Management**: Use AWS Secrets Manager or similar
6. **HTTPS Only Cookies**: Set in production
7. **CSRF Protection**: Add CSRF tokens
8. **API Keys**: Implement for service-to-service auth
9. **Audit Logging**: Log all auth events
10. **Backup Codes**: Enforce 2FA backup codes usage

## Environment Variables Reference

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=auth_db

# Server
NODE_ENV=development
PORT=3000

# JWT
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@auth-system.com

# OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# 2FA
TOTP_WINDOW=2

# Frontend
FRONTEND_URL=http://localhost:3000
```

## Roles and Permissions

### Admin
- All permissions (*)

### Moderator
- read:profile
- update:profile
- moderate:content

### User
- read:profile
- update:profile

## Troubleshooting

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

Solution: Ensure PostgreSQL is running
```bash
# Start PostgreSQL
brew services start postgresql  # macOS
sudo systemctl start postgresql # Linux
```

### OAuth Callback URL Mismatch

Ensure the callback URLs in your OAuth provider settings match the `CALLBACK_URL` environment variables.

### Email Not Sending

1. Check SMTP credentials in `.env`
2. For Gmail: Use App Passwords (not your regular password)
3. Enable "Less secure app access" if needed
4. Check spam folder

### Migration Errors

```bash
# Reset database (destructive!)
npm run migration:revert

# Or connect to DB and drop tables manually
```

## Performance Optimization

- **Database Indexing**: Email and ID fields are indexed
- **Connection Pooling**: TypeORM manages connection pool
- **JWT Verification**: Synchronous operation, very fast
- **Caching**: Consider adding Redis for token blacklist

## Testing

Run all tests:
```bash
npm test
```

With coverage:
```bash
npm run test:coverage
```

Watch mode:
```bash
npm run test:watch
```

## License

MIT

## Support

For issues or questions, please open an issue on GitHub or contact support.

---

**Last Updated:** 2026-07-03
**Version:** 1.0.0
