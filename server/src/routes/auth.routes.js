import express from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  refreshSession,
  register,
  resetPassword,
  switchRole,
} from '#controllers/auth.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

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
