// base service (CRUD):
// - create new location ✅
// - get location ✅
// - get by id ✅
// - update by id ✅
// - delete by id ✅

// another service:
// - get currentPIC location
// - get Location Flow Type By Id
// - get Shipment Unboxed By LocationId ==> Pindah ke Shipment

import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createLocationController,
  deleteLocationController,
  getLocationByIdController,
  getLocationsController,
  updateLocationController,
} from './location.controller.js';
import {
  createLocationBodySchema,
  getLocationByIdParamsSchema,
  getLocationsQuerySchema,
  updateLocationBodySchema,
} from './location.validation.js';

const router = express.Router();

router.use(authenticate);
router.post(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateBody(createLocationBodySchema),
  createLocationController
);
router.get(
  '/',
  authorize([ROLE.SUPER_ADMIN, ROLE.SUPER_ADMIN, ROLE.USER, ROLE.PIC, ROLE.DRIVER]),
  validateQuery(getLocationsQuerySchema),
  getLocationsController
);
router.get(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getLocationByIdParamsSchema),
  getLocationByIdController
);

router.patch(
  '/:id',
  authorize([ROLE.SUPER_ADMIN, ROLE.PIC]),
  validateParams(getLocationByIdParamsSchema),
  validateBody(updateLocationBodySchema),
  updateLocationController
);

router.delete(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getLocationByIdParamsSchema),
  deleteLocationController
);

export default router;
