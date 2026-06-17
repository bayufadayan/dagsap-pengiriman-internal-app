import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchShipments,
  getAllShipments,
  getShipmentById,
  updateShipmentById,
  deleteShipmentById
} from '#controllers/shipment.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchShipments);
router.get('/', getAllShipments);
router.get('/:id', getShipmentById);
router.patch('/:id', updateShipmentById);
router.put('/:id', updateShipmentById);
router.delete('/:id', deleteShipmentById);

export default router;
