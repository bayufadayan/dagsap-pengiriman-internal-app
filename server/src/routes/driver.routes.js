import express from 'express';

import {
  getAvailableDrivers,
  getDriverTasks,
  getDriverTaskDetail,
  scanItem,
  confirmPickup,
  confirmDelivery,
  reportIssue,
  getDriverHistory,
} from '#controllers/driver.controller';

import {
  authenticate,
  authorize,
} from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/available', authorize('ADMIN'), getAvailableDrivers);

router.get('/tasks', authorize('DRIVER', 'ADMIN'), getDriverTasks);
router.get('/tasks/:assignmentId', authorize('DRIVER', 'ADMIN'), getDriverTaskDetail);

router.post('/tasks/:assignmentId/scan', authorize('DRIVER'), scanItem);
router.post('/tasks/:assignmentId/confirm-pickup', authorize('DRIVER'), confirmPickup);
router.post('/tasks/:assignmentId/confirm-delivery', authorize('DRIVER'), confirmDelivery);
router.post('/tasks/:assignmentId/report-issue', authorize('DRIVER'), reportIssue);

router.get('/history', authorize('DRIVER', 'ADMIN'), getDriverHistory);

export default router;
