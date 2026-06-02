import express from 'express';
import { getUserDashboard, getAdminDashboard } from '#controllers/dashboard.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/admin', authorize('ADMIN'), getAdminDashboard);
router.get('/user', authorize('USER'), getUserDashboard);

export default router;
