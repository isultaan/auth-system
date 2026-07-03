import { Router } from 'express';
import * as authController from '../controllers/authController';
import {
  validateRegister,
  validateLogin,
  validateEmail,
  validateResetPassword,
  validateOTP,
  handleValidationErrors
} from '../utils/validators';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// Public routes
router.post('/register', validateRegister, handleValidationErrors, authController.register);
router.post('/login', validateLogin, handleValidationErrors, authController.login);
router.post('/verify-email', authController.verifyEmail);
router.post('/request-password-reset', validateEmail, handleValidationErrors, authController.requestPasswordReset);
router.post('/reset-password', validateResetPassword, handleValidationErrors, authController.resetPassword);
router.post('/refresh-token', authController.refreshToken);

// Protected routes
router.get('/me', authMiddleware, authController.getCurrentUser);
router.post('/logout', authMiddleware, authController.logout);

// 2FA routes
router.post('/2fa/setup', authMiddleware, authController.setup2FA);
router.post('/2fa/enable', authMiddleware, validateOTP, handleValidationErrors, authController.enable2FA);
router.post('/2fa/verify', validateOTP, handleValidationErrors, authController.verify2FA);

export default router;
