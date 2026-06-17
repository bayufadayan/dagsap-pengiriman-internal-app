import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchBoxShipments,
  getAllBoxShipments,
  getBoxShipmentById,
  updateBoxShipmentById,
  deleteBoxShipmentById
} from '#controllers/box-shipment.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchBoxShipments);
router.get('/', getAllBoxShipments);
router.get('/:id', getBoxShipmentById);
router.patch('/:id', updateBoxShipmentById);
router.put('/:id', updateBoxShipmentById);
router.delete('/:id', deleteBoxShipmentById);

export default router;
