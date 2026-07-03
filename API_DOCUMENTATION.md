# API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require the `Authorization` header:
```
Authorization: Bearer {accessToken}
```

---

## Authentication Endpoints

### 1. Register User
Register a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Validation Rules:**
- Email: Valid email format
- Password: Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
- FirstName: Required, non-empty
- LastName: Required, non-empty

**Response (201 Created):**
```json
{
  "message": "User registered successfully. Please verify your email.",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

**cURL Example:**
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

---

### 2. Login User
Authenticate with email and password.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["user"]
  }
}
```

**Notes:**
- Refresh token is also set as an HTTP-only cookie
- User must have verified email to login
- Access token expires in 15 minutes
- Refresh token expires in 7 days

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

---

### 3. Verify Email
Verify email address with token.

**Endpoint:** `POST /auth/verify-email`

**Request Body:**
```json
{
  "token": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response (200 OK):**
```json
{
  "message": "Email verified successfully"
}
```

---

### 4. Request Password Reset
Request a password reset email.

**Endpoint:** `POST /auth/request-password-reset`

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**
```json
{
  "message": "Password reset email sent. Please check your inbox."
}
```

**Notes:**
- Email is sent to the user's registered email
- Reset link expires in 1 hour
- No error if email doesn't exist (security)

---

### 5. Reset Password
Reset password with token from email.

**Endpoint:** `POST /auth/reset-password`

**Request Body:**
```json
{
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "password": "NewSecurePass123!"
}
```

**Validation Rules:**
- Same as registration password rules

**Response (200 OK):**
```json
{
  "message": "Password reset successfully"
}
```

---

### 6. Refresh Access Token
Get a new access token using refresh token.

**Endpoint:** `POST /auth/refresh-token`

**Request Body (either method):**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Or from cookie (automatic if using browser).

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 7. Get Current User
Get authenticated user's information.

**Endpoint:** `GET /auth/me`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "roles": ["user"]
}
```

---

### 8. Logout
Logout and revoke refresh token.

**Endpoint:** `POST /auth/logout`

**Authentication:** Required

**Request Body (optional):**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "message": "Logged out successfully"
}
```

---

## Two-Factor Authentication Endpoints

### 1. Setup 2FA
Initialize 2FA for authenticated user.

**Endpoint:** `POST /auth/2fa/setup`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "secret": "JBSWY3DPEBLW64TMMQ======",
  "qrCode": "otpauth://totp/Auth%20System%20(user-id)..."
}
```

**Notes:**
- User scans QR code with authenticator app (Google Authenticator, Authy, etc.)
- Secret is base32 encoded
- QR code is an otpauth:// URL

---

### 2. Enable 2FA
Verify OTP and enable 2FA.

**Endpoint:** `POST /auth/2fa/enable`

**Authentication:** Required

**Request Body:**
```json
{
  "token": "123456"
}
```

**Response (200 OK):**
```json
{
  "message": "2FA enabled successfully",
  "backupCodes": [
    "ABC123DE",
    "FGH456IJ",
    "KLM789NO",
    ...
  ]
}
```

**Notes:**
- Generate 6-digit code from authenticator app
- 10 backup codes are returned
- Store backup codes safely
- Backup codes are one-time use

---

### 3. Verify 2FA
Verify 2FA code (used during login if 2FA is enabled).

**Endpoint:** `POST /auth/2fa/verify`

**Request Body:**
```json
{
  "token": "123456"
}
```

**Response (200 OK):**
```json
{
  "message": "2FA verified successfully"
}
```

---

## OAuth Endpoints

### 1. Google OAuth Login
Redirect to Google login.

**Endpoint:** `GET /auth/oauth/google`

**Redirects to:** Google OAuth consent screen

---

### 2. Google OAuth Callback
Handled automatically by server.

**Endpoint:** `GET /auth/oauth/google/callback`

**Redirects to:** Frontend with tokens in URL
```
http://localhost:3000/auth-success?token={accessToken}&refreshToken={refreshToken}
```

---

### 3. GitHub OAuth Login
Redirect to GitHub login.

**Endpoint:** `GET /auth/oauth/github`

---

### 4. GitHub OAuth Callback
Handled automatically by server.

**Endpoint:** `GET /auth/oauth/github/callback`

---

## User Management Endpoints

### 1. Get User Profile
Get current user's profile information.

**Endpoint:** `GET /users/profile`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profilePicture": "https://...",
  "roles": ["user"],
  "createdAt": "2026-07-03T12:00:00Z"
}
```

---

### 2. Update User Profile
Update current user's profile.

**Endpoint:** `PUT /users/profile`

**Authentication:** Required

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith"
}
```

**Response (200 OK):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "firstName": "Jane",
    "lastName": "Smith"
  }
}
```

---

### 3. Delete Account
Delete user account permanently.

**Endpoint:** `DELETE /users/account`

**Authentication:** Required

**Response (200 OK):**
```json
{
  "message": "Account deleted successfully"
}
```

**Notes:**
- User must be authenticated
- Deletes all user data
- Irreversible

---

## Error Responses

### 400 Bad Request
```json
{
  "error": {
    "message": "Validation error",
    "statusCode": 400,
    "timestamp": "2026-07-03T12:00:00Z"
  }
}
```

### 401 Unauthorized
```json
{
  "error": {
    "message": "Invalid or expired token",
    "statusCode": 401,
    "timestamp": "2026-07-03T12:00:00Z"
  }
}
```

### 403 Forbidden
```json
{
  "error": {
    "message": "Forbidden: Insufficient permissions",
    "statusCode": 403,
    "timestamp": "2026-07-03T12:00:00Z"
  }
}
```

### 404 Not Found
```json
{
  "error": {
    "message": "User not found",
    "statusCode": 404,
    "timestamp": "2026-07-03T12:00:00Z"
  }
}
```

### 500 Server Error
```json
{
  "error": {
    "message": "Internal server error",
    "statusCode": 500,
    "timestamp": "2026-07-03T12:00:00Z"
  }
}
```

---

## Status Codes Reference

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid auth |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error - Internal error |

---

## Authentication Flow Diagram

```
1. User registers
   ↓
2. Verification email sent
   ↓
3. User clicks verification link
   ↓
4. User logs in
   ↓
5. Server returns accessToken + refreshToken
   ↓
6. Client stores tokens
   ↓
7. Client uses accessToken for API calls
   ↓
8. When accessToken expires, use refreshToken to get new one
   ↓
9. User logs out → refreshToken revoked
```

---

## Token Structure

**Access Token Claims:**
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "roles": ["user"],
  "iat": 1234567890,
  "exp": 1234567900
}
```

**Refresh Token Claims:**
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "roles": ["user"],
  "iat": 1234567890,
  "exp": 1234654290
}
```

---

## Rate Limiting
Currently not implemented. Recommended for production.

## CORS
Configured for `http://localhost:3000` in development.

Update `FRONTEND_URL` in `.env` for production.

---

**Last Updated:** 2026-07-03
**API Version:** v1
