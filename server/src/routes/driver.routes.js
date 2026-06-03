import express from 'express';
import {
  getAvailableDrivers,
  getDriverTasks,
  getDriverTaskDetail,
  getDriverHistory,
  getDriverProfile,
} from '#controllers/driver.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/available', authorize('ADMIN'), getAvailableDrivers);

router.get('/tasks', authorize('DRIVER', 'ADMIN'), getDriverTasks);
router.get('/tasks/:assignmentId', authorize('DRIVER', 'ADMIN'), getDriverTaskDetail);

router.get('/history', authorize('DRIVER', 'ADMIN'), getDriverHistory);
router.get('/profile', authorize('DRIVER', 'ADMIN'), getDriverProfile);

export default router;
