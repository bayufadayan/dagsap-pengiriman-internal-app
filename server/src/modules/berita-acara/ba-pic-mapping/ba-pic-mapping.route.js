import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBaPicMappingController,
  deleteBaPicMappingController,
  getBaPicMappingController,
  listBaPicMappingsController,
  patchBaPicMappingController,
  setDefaultBaPicMappingController,
} from './ba-pic-mapping.controller.js';
import {
  createMappingSchema,
  idParamsSchema,
  mappingQuerySchema,
  patchMappingSchema,
} from './ba-pic-mapping.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(mappingQuerySchema), listBaPicMappingsController);
router.post('/', admin, validateBody(createMappingSchema), createBaPicMappingController);
router.get('/:id', admin, validateParams(idParamsSchema), getBaPicMappingController);
router.delete('/:id', admin, validateParams(idParamsSchema), deleteBaPicMappingController);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchMappingSchema),
  patchBaPicMappingController
);
router.post(
  '/:id/set-default',
  admin,
  validateParams(idParamsSchema),
  setDefaultBaPicMappingController
);

export default router;
