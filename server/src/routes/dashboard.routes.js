import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  getAdminDashboardData,
  getUserDashboardData,
  getPicDashboardData,
} from '#controllers/dashboard.controller';

const router = Router();

router.use(authenticate);

router.get('/admin', authorize(ROLE.SUPER_ADMIN), getAdminDashboardData);
router.get('/user', authorize(ROLE.USER, ROLE.SUPER_ADMIN), getUserDashboardData);
router.get('/pic', authorize(ROLE.PIC, ROLE.SUPER_ADMIN), getPicDashboardData);

export default router;
