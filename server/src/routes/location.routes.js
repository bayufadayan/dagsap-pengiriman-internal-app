import express from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  createLocation,
  deleteLocation,
  getAllLocations,
  getCurrentPicLocation,
  getLocationById,
  getLocationFlowTypeById,
  getShipmentUnboxedByLocationId,
  searchLocations,
  updateCurrentPicLocation,
  updateLocation,
} from '#controllers/location.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize(ROLE.SUPER_ADMIN, ROLE.USER, ROLE.DRIVER, ROLE.PIC), searchLocations);

router.get('/', authorize(ROLE.SUPER_ADMIN), getAllLocations);
router.post('/', authorize(ROLE.SUPER_ADMIN), createLocation);
router.get('/current', authorize(ROLE.PIC), getCurrentPicLocation);
router.patch('/current', authorize(ROLE.PIC), updateCurrentPicLocation);
router.get('/check-flow/:id', authorize(ROLE.SUPER_ADMIN, ROLE.USER, ROLE.DRIVER, ROLE.PIC), getLocationFlowTypeById);
router.get('/:id/shipments/unboxed', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), getShipmentUnboxedByLocationId);
router.get('/:id', authorize(ROLE.SUPER_ADMIN), getLocationById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateLocation);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteLocation);

export default router;
