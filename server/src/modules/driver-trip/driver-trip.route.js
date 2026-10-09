import express from 'express';

import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import {
  arriveDriverTripController,
  createManualPickupController,
  departDriverTripController,
  executivePickupExistingController,
  getManualPickupOptionsController,
} from './driver-trip.controller.js';
import {
  arriveDriverTripBodySchema,
  createManualPickupBodySchema,
  departDriverTripBodySchema,
  departDriverTripParamsSchema,
  executivePickupExistingBodySchema,
} from './driver-trip.validation.js';

const router = express.Router();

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
