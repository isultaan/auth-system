import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../middlewares/errorHandler';

const authService = new AuthService();

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, firstName, lastName } = req.body;

  const user = await authService.register({
    email,
    password,
    firstName,
    lastName
  });

  res.status(201).json({
    message: 'User registered successfully. Please verify your email.',
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    }
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const response = await authService.login({
    email,
    password
  });

  res.cookie('refreshToken', response.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json(response);
});

export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.body;

  await authService.verifyEmail(token);

  res.json({ message: 'Email verified successfully' });
});

export const requestPasswordReset = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;

  await authService.requestPasswordReset(email);

  res.json({ message: 'Password reset email sent. Please check your inbox.' });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;

  await authService.resetPassword(token, password);

  res.json({ message: 'Password reset successfully' });
});

export const setup2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const result = await authService.setup2FA(req.user.id);

  res.json(result);
});

export const enable2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { token } = req.body;

  const backupCodes = await authService.enable2FA(req.user.id, token);

  res.json({
    message: '2FA enabled successfully',
    backupCodes
  });
});

export const verify2FA = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { token } = req.body;

  const verified = await authService.verify2FA(req.user.id, token);

  if (!verified) {
    return res.status(401).json({ message: 'Invalid 2FA token' });
  }

  res.json({ message: '2FA verified successfully' });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;

  if (!token) {
    return res.status(401).json({ message: 'Refresh token required' });
  }

  const result = await authService.refreshAccessToken(token);

  res.json(result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;

  if (token) {
    await authService.logout(token);
  }

  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  res.json(req.user);
});
