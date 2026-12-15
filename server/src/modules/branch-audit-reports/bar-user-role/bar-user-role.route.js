import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  listBarUserRolesController,
  replaceBarUserRolesController,
} from './bar-user-role.controller.js';
import {
  emptyQuerySchema,
  replaceUserRolesSchema,
  userIdParamsSchema,
} from './bar-user-role.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBarUserRolesController);
router.put(
  '/:userId',
  admin,
  validateParams(userIdParamsSchema),
  validateBody(replaceUserRolesSchema),
  replaceBarUserRolesController
);

export default router;
