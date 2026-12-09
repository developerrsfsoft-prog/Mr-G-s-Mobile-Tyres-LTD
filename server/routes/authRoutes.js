import { Router } from 'express';
import {
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  updateAdminPassword,
} from '../controllers/authController.js';
import { requireAdmin, optionalAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/login', authLimiter, loginAdmin);
router.post('/logout', optionalAdmin, logoutAdmin);
router.get('/me', requireAdmin, getCurrentAdmin);
router.put('/password', requireAdmin, updateAdminPassword);

export default router;
