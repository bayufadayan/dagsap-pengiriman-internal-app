import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBarRoleController,
  deleteBarRoleController,
  getBarRoleController,
  getBarRoleUsersController,
  listBarRolesController,
  patchBarRoleController,
  replaceBarRoleUsersController,
} from './bar-role.controller.js';
import {
  createRoleSchema,
  emptyQuerySchema,
  idParamsSchema,
  patchRoleSchema,
  replaceRoleUsersSchema,
} from './bar-role.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBarRolesController);
router.post('/', admin, validateBody(createRoleSchema), createBarRoleController);
router.get('/:id', admin, validateParams(idParamsSchema), getBarRoleController);
router.get('/:id/users', admin, validateParams(idParamsSchema), getBarRoleUsersController);
router.put(
  '/:id/users',
  admin,
  validateParams(idParamsSchema),
  validateBody(replaceRoleUsersSchema),
  replaceBarRoleUsersController
);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchRoleSchema),
  patchBarRoleController
);
router.delete('/:id', admin, validateParams(idParamsSchema), deleteBarRoleController);

export default router;
