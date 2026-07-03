import { Router } from 'express';
import * as adminController from '../controllers/adminController';
import { authMiddleware, rbacMiddleware } from '../middlewares/authMiddleware';

const router = Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(rbacMiddleware(['admin']));

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users/assign-role', adminController.assignRole);
router.post('/users/remove-role', adminController.removeRole);
router.post('/users/deactivate', adminController.deactivateUser);
router.post('/users/reactivate', adminController.reactivateUser);
router.delete('/users', adminController.deleteUser);

// Role management
router.get('/roles', adminController.getAllRoles);

// System statistics
router.get('/stats', adminController.getSystemStats);

export default router;
