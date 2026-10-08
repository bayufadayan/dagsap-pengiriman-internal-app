import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';

import {
  getDriverDashboardController,
  getUserDashboardController,
} from './dashboard.controller.js';

const router = express.Router();

router.use(authenticate);
router.get('/user', authorize([ROLE.USER]), getUserDashboardController);
router.get(
  '/driver',
  authorize([ROLE.SUPER_ADMIN, ROLE.DRIVER]),
  getDriverDashboardController
);

export default router;
