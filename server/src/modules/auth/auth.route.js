import express from 'express';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { loginLimiter } from '#shared/middlewares/rate-limit.middleware';
import {
  changePasswordController,
  forgotPasswordController,
  loginController,
  logoutController,
  refreshSessionController,
  registerController,
  resetPasswordController,
  switchRoleController,
} from './auth.controller.js';

const router = express.Router();

router.post('/login', loginLimiter, loginController);
router.post('/refresh', refreshSessionController);
router.post(
  '/register',
  authenticate,
  authorize([ROLE.SUPER_ADMIN]),
  registerController
);
router.post('/switch-role', authenticate, switchRoleController);
router.post('/change-password', authenticate, changePasswordController);
router.post('/forgot-password', forgotPasswordController);
router.post('/reset-password', resetPasswordController);
router.post('/logout', authenticate, logoutController);

export default router;
