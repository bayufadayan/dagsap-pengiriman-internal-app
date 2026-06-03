import express from 'express';
import {
  getAvailableDrivers,
  getDriverTasks,
  getDriverTaskDetail,
  getDriverHistory,
  getDriverProfile,
  validateDriverScan,
  confirmDriverPickup,
  confirmDriverDelivery,
  reportDriverIssue,
} from '#controllers/driver.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/available', authorize('ADMIN'), getAvailableDrivers);

router.post('/scans/validate', authorize('DRIVER'), validateDriverScan);

router.get('/tasks', authorize('DRIVER', 'ADMIN'), getDriverTasks);
router.get('/tasks/:assignmentId', authorize('DRIVER', 'ADMIN'), getDriverTaskDetail);

router.post('/tasks/:assignmentId/confirm-pickup', authorize('DRIVER'), confirmDriverPickup);
router.post('/tasks/:assignmentId/confirm-delivery', authorize('DRIVER'), confirmDriverDelivery);
router.post('/tasks/:assignmentId/report-issue', authorize('DRIVER'), reportDriverIssue);

router.get('/history', authorize('DRIVER', 'ADMIN'), getDriverHistory);
router.get('/profile', authorize('DRIVER', 'ADMIN'), getDriverProfile);

export default router;
