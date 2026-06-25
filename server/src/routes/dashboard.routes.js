import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import { getUserDashboardData } from '#controllers/dashboard.controller';

const router = Router();

router.use(authenticate);

router.get('/user', authorize(ROLE.USER, ROLE.SUPER_ADMIN), getUserDashboardData);

export default router;
