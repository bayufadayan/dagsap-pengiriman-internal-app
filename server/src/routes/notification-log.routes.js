import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchNotificationLogs,
  getAllNotificationLogs,
  getNotificationLogById,
  updateNotificationLogById,
  deleteNotificationLogById
} from '#controllers/notification-log.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchNotificationLogs);
router.get('/', getAllNotificationLogs);
router.get('/:id', getNotificationLogById);
router.patch('/:id', updateNotificationLogById);
router.put('/:id', updateNotificationLogById);
router.delete('/:id', deleteNotificationLogById);

export default router;
