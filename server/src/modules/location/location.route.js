// base service (CRUD):
// - create new location
// - get location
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
import { validateQuery } from '#shared/middlewares/validation.middleware';

import { getLocationsController } from './location.controller.js';
import { getLocationsQuerySchema } from './location.validation.js';

const router = express.Router();

router.get(
  '/',
  authenticate,
  authorize([ROLE.SUPER_ADMIN]),
  validateQuery(getLocationsQuerySchema),
  getLocationsController
);

export default router;
