import express from 'express';
import {
  searchLocations,
  getAllLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
} from '#controllers/location.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize(ROLE.SUPER_ADMIN, ROLE.USER, ROLE.DRIVER), searchLocations);

router.get('/', authorize(ROLE.SUPER_ADMIN), getAllLocations);
router.post('/', authorize(ROLE.SUPER_ADMIN), createLocation);
router.get('/:id', authorize(ROLE.SUPER_ADMIN), getLocationById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateLocation);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteLocation);

export default router;
