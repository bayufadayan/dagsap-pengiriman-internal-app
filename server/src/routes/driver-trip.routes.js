import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  arriveDriverTrip,
  completeDriverTrip,
  createDriverTrip,
  deleteDriverTripById,
  departDriverTrip,
  getAllDriverTrips,
  getDriverTripArrivalProof,
  getDriverTripById,
  getDriverTripShipments,
  requestPickupCancellation,
  reviewPickupCancellation,
  searchDriverTrips,
  unloadDriverTrip,
  updateDriverTripById,
} from '#controllers/driver-trip.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = Router();
const driverTripOperationalRoles = [ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER];

router.use(authenticate);

// Endpoint operasional driver trip
router.post('/', authorize(...driverTripOperationalRoles), createDriverTrip);
router.get('/:id/shipments', authorize(...driverTripOperationalRoles), getDriverTripShipments);
router.get(
  '/:id/arrival-proof',
  authorize(...driverTripOperationalRoles),
  getDriverTripArrivalProof
);
router.post('/:id/depart', authorize(...driverTripOperationalRoles), departDriverTrip);
router.post('/:id/arrive', authorize(...driverTripOperationalRoles), arriveDriverTrip);
router.post('/:id/unload', authorize(...driverTripOperationalRoles), unloadDriverTrip);
router.post('/:id/complete', authorize(...driverTripOperationalRoles), completeDriverTrip);
router.post('/:id/cancellation-request', authorize(ROLE.DRIVER), requestPickupCancellation);
router.patch(
  '/cancellation-requests/:requestId/review',
  authorize(ROLE.SUPER_ADMIN, ROLE.PIC),
  reviewPickupCancellation
);

// Base endpoint admin
router.get('/search', authorize(ROLE.SUPER_ADMIN), searchDriverTrips);
router.get('/', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER), getAllDriverTrips);
router.get('/:id', authorize(ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.DRIVER), getDriverTripById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateDriverTripById);
router.put('/:id', authorize(ROLE.SUPER_ADMIN), updateDriverTripById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteDriverTripById);

export default router;
