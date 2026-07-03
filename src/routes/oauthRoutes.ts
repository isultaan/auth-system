import { Router } from 'express';
import passport from 'passport';
import { AuthService } from '../services/authService';
import { asyncHandler } from '../middlewares/errorHandler';

const router = Router();
const authService = new AuthService();

router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  asyncHandler(async (req: any, res) => {
    const response = await authService.loginWithOAuth(req.user);

    res.cookie('refreshToken', response.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth-success?token=${response.accessToken}&refreshToken=${response.refreshToken}`;
    res.redirect(redirectUrl);
  })
);

router.get(
  '/github',
  passport.authenticate('github', { scope: ['user:email'] })
);

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login' }),
  asyncHandler(async (req: any, res) => {
    const response = await authService.loginWithOAuth(req.user);

    res.cookie('refreshToken', response.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth-success?token=${response.accessToken}&refreshToken=${response.refreshToken}`;
    res.redirect(redirectUrl);
  })
);

export default router;
