import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBarTypeController,
  deleteBarTypeController,
  getBarTypeController,
  listBarTypesController,
  patchBarTypeController,
} from './bar-type.controller.js';
import {
  createBarTypeSchema,
  emptyQuerySchema,
  idParamsSchema,
  patchBarTypeSchema,
} from './bar-type.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBarTypesController);
router.post('/', admin, validateBody(createBarTypeSchema), createBarTypeController);
router.get('/:id', admin, validateParams(idParamsSchema), getBarTypeController);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchBarTypeSchema),
  patchBarTypeController
);
router.delete('/:id', admin, validateParams(idParamsSchema), deleteBarTypeController);

export default router;
