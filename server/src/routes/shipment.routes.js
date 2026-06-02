import express from 'express';
import multer from 'multer';
import {
  createShipment,
  getAllShipments,
  getShipmentByCode,
} from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

router.post('/', authorize('ADMIN', 'USER'), upload.array('image'), createShipment);

router.get('/', authorize('ADMIN'), getAllShipments);
router.get('/:code', getShipmentByCode);

export default router;
