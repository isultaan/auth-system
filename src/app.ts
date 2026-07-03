import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import passport from './config/oauth';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import adminRoutes from './routes/adminRoutes';
import oauthRoutes from './routes/oauthRoutes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth/oauth', oauthRoutes);

// Swagger documentation route
app.get('/api/docs', (req, res) => {
  res.json({
    version: '1.0.0',
    title: 'Authentication API',
    endpoints: {
      auth: {
        register: { method: 'POST', path: '/api/auth/register' },
        login: { method: 'POST', path: '/api/auth/login' },
        logout: { method: 'POST', path: '/api/auth/logout' },
        verifyEmail: { method: 'POST', path: '/api/auth/verify-email' },
        requestPasswordReset: { method: 'POST', path: '/api/auth/request-password-reset' },
        resetPassword: { method: 'POST', path: '/api/auth/reset-password' },
        refreshToken: { method: 'POST', path: '/api/auth/refresh-token' },
        getCurrentUser: { method: 'GET', path: '/api/auth/me' },
        setup2FA: { method: 'POST', path: '/api/auth/2fa/setup' },
        enable2FA: { method: 'POST', path: '/api/auth/2fa/enable' },
        verify2FA: { method: 'POST', path: '/api/auth/2fa/verify' },
        googleOAuth: { method: 'GET', path: '/api/auth/oauth/google' },
        googleCallback: { method: 'GET', path: '/api/auth/oauth/google/callback' },
        githubOAuth: { method: 'GET', path: '/api/auth/oauth/github' },
        githubCallback: { method: 'GET', path: '/api/auth/oauth/github/callback' }
      },
      users: {
        getProfile: { method: 'GET', path: '/api/users/profile' },
        updateProfile: { method: 'PUT', path: '/api/users/profile' },
        deleteAccount: { method: 'DELETE', path: '/api/users/account' }
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
