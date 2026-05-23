import express from 'express';
import { createShipment, getAllShipments, getShipmentByCode } from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);
router.post('/', createShipment);
router.get('/', authorize('ADMIN'), getAllShipments);
router.get('/:code', getShipmentByCode);

export default router;
