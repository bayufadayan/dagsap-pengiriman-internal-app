import express from 'express';
import {
  login,
  register,
  refreshSession,
  changePassword,
  forgotPassword,
  resetPassword,
} from '#controllers/auth.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refreshSession);
router.post('/register', authenticate, authorize('SUPER_ADMIN'), register);
router.post('/change-password', authenticate, changePassword);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
