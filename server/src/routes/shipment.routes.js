import express from 'express';
import { createShipment, getAllShipments, getShipmentByCode } from '#controllers/shipment.controller';
import { authenticate } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);
router.post('/', createShipment);
router.get('/', getAllShipments);
router.get('/:code', getShipmentByCode);

export default router;
