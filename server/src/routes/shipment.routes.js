import express from 'express';
import { createShipment } from '#controllers/shipment.controller';
import { authenticate } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);
router.post('/', createShipment);

export default router;
