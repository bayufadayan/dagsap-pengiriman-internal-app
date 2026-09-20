import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  assignDriver,
  cancelDriverAssignment,
  createBox,
  deleteBoxById,
  getAllBoxes,
  getBoxById,
  getBoxShipments,
  getIncomingBoxes,
  getManualPickupOptions,
  getOpenBox,
  lockBox,
  removeShipmentFromBox,
  scanShipmentToBox,
  searchBoxes,
  unlockBox,
  updateBoxById,
} from '#controllers/box.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = Router();
const boxOperationalRoles = [ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.USER, ROLE.DRIVER];

router.use(authenticate);

// Endpoint operasional box
router.post('/', authorize(...boxOperationalRoles), createBox);
router.get('/incoming', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), getIncomingBoxes);
router.get(
  '/manual-pickup-options',
  authorize(ROLE.DRIVER),
  getManualPickupOptions
);
router.get('/open', authorize(...boxOperationalRoles), getOpenBox);
router.get('/:id/shipments', authorize(...boxOperationalRoles), getBoxShipments);
router.post('/:id/scan-shipment', authorize(...boxOperationalRoles), scanShipmentToBox);
router.post('/:id/remove-shipment', authorize(...boxOperationalRoles), removeShipmentFromBox);
router.post('/:id/lock', authorize(...boxOperationalRoles), lockBox);
router.post('/:id/unlock', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), unlockBox);
router.post('/:id/assign-driver', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), assignDriver);
router.delete(
  '/:id/driver-assignment',
  authorize(ROLE.SUPER_ADMIN, ROLE.PIC),
  cancelDriverAssignment
);

// Base endpoint admin
router.get('/search', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER), searchBoxes);
router.get('/', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER), getAllBoxes);
router.get('/:id', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER), getBoxById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER, ROLE.USER), updateBoxById);
router.put('/:id', authorize(ROLE.SUPER_ADMIN), updateBoxById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), deleteBoxById);

export default router;
