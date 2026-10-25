import express from 'express';

import { getLocationsQuerySchema } from '#modules/location/location.validation';
import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  arriveDriverTripController,
  createManualPickupController,
  departDriverTripController,
  executiveDeliverController,
  executivePickupExistingController,
  executivePickupNewController,
  getDriverTripHistoryController,
  getExecutiveLocationsController,
  getManualPickupOptionsController,
} from './driver-trip.controller.js';
import {
  arriveDriverTripBodySchema,
  createManualPickupBodySchema,
  departDriverTripBodySchema,
  departDriverTripParamsSchema,
  executiveDeliverBodySchema,
  executivePickupExistingBodySchema,
  executivePickupNewBodySchema,
  getDriverTripHistoryQuerySchema,
} from './driver-trip.validation.js';

const router = express.Router();

router.get(
  '/history',
  authenticate,
  authorize([ROLE.DRIVER]),
  validateQuery(getDriverTripHistoryQuerySchema),
  getDriverTripHistoryController
);

router.get(
  '/executive/locations',
  authenticate,
  authorize([ROLE.DRIVER, ROLE.SUPER_ADMIN]),
  validateQuery(getLocationsQuerySchema),
  getExecutiveLocationsController
);

router.get(
  '/manual-pickup/options',
  authenticate,
  authorize([ROLE.DRIVER]),
  getManualPickupOptionsController
);

router.post(
  '/manual-pickup',
  authenticate,
  authorize([ROLE.DRIVER]),
  validateBody(createManualPickupBodySchema),
  createManualPickupController
);

router.post(
  '/executive/pickup-existing',
  authenticate,
  authorize([ROLE.DRIVER]),
  uploadImagesMiddleware,
  validateBody(executivePickupExistingBodySchema),
  executivePickupExistingController
);

router.post(
  '/executive/pickup-new',
  authenticate,
  authorize([ROLE.DRIVER]),
  uploadImagesMiddleware,
  validateBody(executivePickupNewBodySchema),
  executivePickupNewController
);

router.post(
  '/:id/executive-deliver',
  authenticate,
  authorize([ROLE.DRIVER]),
  validateParams(departDriverTripParamsSchema),
  uploadImagesMiddleware,
  validateBody(executiveDeliverBodySchema),
  executiveDeliverController
);

router.post(
  '/:id/depart',
  authenticate,
  authorize([ROLE.DRIVER]),
  validateParams(departDriverTripParamsSchema),
  validateBody(departDriverTripBodySchema),
  departDriverTripController
);

router.post(
  '/:id/arrive',
  authenticate,
  authorize([ROLE.DRIVER]),
  validateParams(departDriverTripParamsSchema),
  uploadImagesMiddleware,
  validateBody(arriveDriverTripBodySchema),
  arriveDriverTripController
);

export default router;
