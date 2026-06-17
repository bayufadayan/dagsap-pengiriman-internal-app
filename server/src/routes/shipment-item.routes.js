import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchShipmentItems,
  getAllShipmentItems,
  getShipmentItemById,
  updateShipmentItemById,
  deleteShipmentItemById
} from '#controllers/shipment-item.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchShipmentItems);
router.get('/', getAllShipmentItems);
router.get('/:id', getShipmentItemById);
router.patch('/:id', updateShipmentItemById);
router.put('/:id', updateShipmentItemById);
router.delete('/:id', deleteShipmentItemById);

export default router;
