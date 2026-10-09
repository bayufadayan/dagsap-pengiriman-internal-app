import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import { departDriverTripController } from './driver-trip.controller.js';
import {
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

export default router;
