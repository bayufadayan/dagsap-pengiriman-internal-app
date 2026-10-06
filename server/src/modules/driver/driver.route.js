import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';

import { getDriverMonitoringController } from './driver.controller.js';

const router = express.Router();

router.get(
  '/monitoring',
  authenticate,
  authorize([ROLE.PIC]),
  getDriverMonitoringController
);

export default router;
