import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';

import { getUserDashboardController } from './dashboard.controller.js';

const router = express.Router();

router.get(
  '/user',
  authenticate,
  authorize([ROLE.USER]),
  getUserDashboardController
);

export default router;
