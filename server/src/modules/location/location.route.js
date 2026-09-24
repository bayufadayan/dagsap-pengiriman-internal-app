// base service (CRUD):
// - create new location ✅
// - get location ✅
// - get by id
// - update by id
// - delete by id

// another service:
// - get currentPIC location
// - get Location Flow Type By Id
// - get Shipment Unboxed By LocationId ==> Pindah ke Shipment

import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  getLocationByIdController,
  getLocationsController,
} from './location.controller.js';
import {
  getLocationByIdParamsSchema,
  getLocationsQuerySchema,
} from './location.validation.js';

const router = express.Router();

router.use(authenticate);
router.get(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateQuery(getLocationsQuerySchema),
  getLocationsController
);

router.get(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getLocationByIdParamsSchema),
  getLocationByIdController
);

export default router;
