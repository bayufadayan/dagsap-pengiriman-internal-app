import express from 'express';

import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import {
  arriveDriverTripController,
  departDriverTripController,
} from './driver-trip.controller.js';
import {
  arriveDriverTripBodySchema,
  departDriverTripBodySchema,
  departDriverTripParamsSchema,
} from './driver-trip.validation.js';

const router = express.Router();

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
