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

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize('ADMIN', 'USER'), searchLocations);

router.get('/', authorize('ADMIN'), getAllLocations);
router.post('/', authorize('ADMIN'), createLocation);
router.get('/:id', authorize('ADMIN'), getLocationById);
router.patch('/:id', authorize('ADMIN'), updateLocation);
router.delete('/:id', authorize('ADMIN'), deleteLocation);

export default router;
