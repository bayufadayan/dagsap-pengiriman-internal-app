import express from 'express';
import { getMonitoringShipments } from '#controllers/monitoring.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/shipments', authorize('ADMIN'), getMonitoringShipments);

export default router;
