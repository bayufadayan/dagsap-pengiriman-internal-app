import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  getAdminDashboardData,
  getPicDashboardData,
  getUserDashboardData,
} from '#controllers/dashboard.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/admin', authorize(ROLE.SUPER_ADMIN), getAdminDashboardData);
router.get('/user', authorize(ROLE.USER, ROLE.SUPER_ADMIN), getUserDashboardData);
router.get('/pic', authorize(ROLE.PIC, ROLE.SUPER_ADMIN), getPicDashboardData);

export default router;
