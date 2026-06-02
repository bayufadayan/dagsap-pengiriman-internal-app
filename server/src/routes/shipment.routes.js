import express from 'express';
import multer from 'multer';
import {
  createShipment,
  getAllShipments,
  getShipmentByCode,
  getMyShipments,
  getIncomingShipments,
  getDriverTasks,
  assignDriver,
  updateShipmentStatus,
  receiveShipment,
} from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

router.post('/', authorize('ADMIN', 'USER'), upload.array('image'), createShipment);
router.get('/', authorize('ADMIN'), getAllShipments);

router.get('/my', authorize('USER', 'ADMIN'), getMyShipments);
router.get('/incoming', authorize('USER', 'ADMIN'), getIncomingShipments);
router.get('/driver/tasks', authorize('DRIVER', 'ADMIN'), getDriverTasks);
router.patch('/:id/assign-driver', authorize('ADMIN'), assignDriver);
router.patch('/:id/status', authorize('DRIVER', 'ADMIN'), updateShipmentStatus);
router.patch('/:id/receive', authorize('USER', 'ADMIN'), receiveShipment);
router.get('/:code', getShipmentByCode);

export default router;
