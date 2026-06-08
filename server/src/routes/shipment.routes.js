import express from 'express';
import {
  getAllShipments,
  getShipmentById,
  updateShipment,
  deleteShipment,
} from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), getAllShipments);
router.get('/:id', authorize('ADMIN', 'DRIVER', 'USER'), getShipmentById);
router.patch('/:id', authorize('ADMIN'), updateShipment);
router.delete('/:id', authorize('ADMIN'), deleteShipment);

export default router;
