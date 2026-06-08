import express from 'express';
import {
  createShipment,
  getAllShipments,
  getShipmentById,
  updateShipment,
  deleteShipment,
  getMyShipments,
  getIncomingShipments,
  getShipmentByCode,
  assignDriver,
  cancelShipment,
} from '#controllers/shipment.controller';
import {
  authenticate,
  authorize,
} from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('USER', 'ADMIN'), createShipment);
router.get('/', authorize('ADMIN'), getAllShipments);

router.get('/my', authorize('USER', 'ADMIN'), getMyShipments);
router.get('/incoming', authorize('USER', 'ADMIN'), getIncomingShipments);
router.get('/track/:code', authenticate, getShipmentByCode);

router.get('/:id', authorize('ADMIN', 'DRIVER', 'USER'), getShipmentById);
router.patch('/:id/assign-driver', authorize('ADMIN'), assignDriver);
router.patch('/:id/cancel', authorize('USER', 'ADMIN'), cancelShipment);
router.patch('/:id', authorize('ADMIN'), updateShipment);
router.delete('/:id', authorize('ADMIN'), deleteShipment);

// confirm shipment belum

export default router;
