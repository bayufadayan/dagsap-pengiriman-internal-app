import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchDriverTrips,
  getAllDriverTrips,
  getDriverTripById,
  updateDriverTripById,
  deleteDriverTripById
} from '#controllers/driver-trip.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchDriverTrips);
router.get('/', getAllDriverTrips);
router.get('/:id', getDriverTripById);
router.patch('/:id', updateDriverTripById);
router.put('/:id', updateDriverTripById);
router.delete('/:id', deleteDriverTripById);

export default router;
