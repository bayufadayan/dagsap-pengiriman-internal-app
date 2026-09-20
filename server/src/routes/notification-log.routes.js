import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  deleteNotificationLogById,
  getAllNotificationLogs,
  getNotificationLogById,
  searchNotificationLogs,
  updateNotificationLogById} from '#controllers/notification-log.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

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
