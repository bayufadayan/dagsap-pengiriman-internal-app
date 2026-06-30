import express from 'express';
import {
  login,
  register,
  refreshSession,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  switchRole,
} from '#controllers/auth.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refreshSession);
router.post('/register', authenticate, authorize(ROLE.SUPER_ADMIN), register);
router.post('/switch-role', authenticate, switchRole);
router.post('/change-password', authenticate, changePassword);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logout);

export default router;
