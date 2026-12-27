import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBaUserRoleController,
  deleteBaUserRoleController,
  listBaUserRolesController,
  replaceBaUserRolesController,
} from './ba-user-role.controller.js';
import {
  emptyQuerySchema,
  idParamsSchema,
  replaceUserRolesSchema,
  userIdParamsSchema,
  userRoleSchema,
} from './ba-user-role.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBaUserRolesController);
router.post('/', admin, validateBody(userRoleSchema), createBaUserRoleController);
router.put(
  '/:userId',
  admin,
  validateParams(userIdParamsSchema),
  validateBody(replaceUserRolesSchema),
  replaceBaUserRolesController
);
router.delete('/:id', admin, validateParams(idParamsSchema), deleteBaUserRoleController);

export default router;
