import express from 'express';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { loginLimiter } from '#shared/middlewares/rate-limit.middleware';
import {
  loginController,
  refreshSessionController,
  registerController,
  switchRoleController,
} from './auth.controller.js';

const router = express.Router();

router.post('/login', loginLimiter, loginController);
router.post('/refresh', refreshSessionController);
router.post(
  '/register',
  authenticate,
  authorize(ROLE.SUPER_ADMIN),
  registerController
);
router.post('/switch-role', authenticate, switchRoleController);

export default router;
