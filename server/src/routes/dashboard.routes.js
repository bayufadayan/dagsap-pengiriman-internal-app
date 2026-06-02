import express from 'express';
import { getUserDashboard } from '#controllers/dashboard.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

// Endpoint: GET /api/dashboard/user
router.get('/user', authorize('USER'), getUserDashboard);

export default router;
