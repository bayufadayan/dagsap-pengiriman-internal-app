import express from 'express';

import {
  getUserDashboard,
  getAdminDashboard,
  getDriverDashboard,
} from '#controllers/dashboard.controller';

import {
  authenticate,
  authorize,
} from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorize('ADMIN'), getAdminDashboard);
router.get('/user', authorize('USER', 'ADMIN'), getUserDashboard);
router.get('/driver', authorize('DRIVER', 'ADMIN'), getDriverDashboard);

export default router;
