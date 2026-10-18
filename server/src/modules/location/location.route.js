import express from 'express';

import { adminMasterControllers } from '#modules/admin/master/master.controller';
import { createLocationSchema } from '#modules/admin/master/master.validation';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  getLocationByIdController,
  getLocationsController,
  updateLocationController,
} from './location.controller.js';
import {
  getLocationByIdParamsSchema,
  getLocationsQuerySchema,
  updateLocationBodySchema,
} from './location.validation.js';

const router = express.Router();

router.use(authenticate);
router.post(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateBody(createLocationSchema),
  adminMasterControllers.createLocation
);
router.get(
  '/',
  authorize([ROLE.SUPER_ADMIN, ROLE.USER, ROLE.PIC, ROLE.DRIVER]),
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
  (req, res, next) =>
    req.user.roles.includes(ROLE.SUPER_ADMIN)
      ? adminMasterControllers.updateLocation(req, res, next)
      : updateLocationController(req, res, next)
);
router.delete(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getLocationByIdParamsSchema),
  adminMasterControllers.deleteLocation
);

export default router;
