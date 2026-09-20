import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  deleteBoxShipmentById,
  getAllBoxShipments,
  getBoxShipmentById,
  getBoxShipmentsByBox,
  getBoxShipmentsByShipment,
  searchBoxShipments,
  updateBoxShipmentById,
} from '#controllers/box-shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = Router();
const boxShipmentOperationalRoles = [ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.USER];

router.use(authenticate);

router.get('/by-box/:boxId', authorize(...boxShipmentOperationalRoles), getBoxShipmentsByBox);
router.get('/by-shipment/:shipmentId', authorize(...boxShipmentOperationalRoles), getBoxShipmentsByShipment);

router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchBoxShipments);
router.get('/', getAllBoxShipments);
router.get('/:id', getBoxShipmentById);
router.patch('/:id', updateBoxShipmentById);
router.put('/:id', updateBoxShipmentById);
router.delete('/:id', deleteBoxShipmentById);

export default router;
