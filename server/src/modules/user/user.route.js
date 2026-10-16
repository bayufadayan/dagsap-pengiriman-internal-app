// base service (CRUD): ✅

// another service:
// - Patch change navigation mode
// - get my profile
// - search user
// - get user by role (role default dan roles)

import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  deleteUserController,
  getMyProfileController,
  getUserByIdController,
  getUsersController,
  replaceUserRolesController,
  updateMyNavigationModeController,
  updateUserController,
} from './user.controller.js';
import {
  getUserByIdParamsSchema,
  getUsersQuerySchema,
  replaceUserRolesBodySchema,
  updateMyNavigationModeBodySchema,
  updateUserBodySchema,
} from './user.validation.js';
import { ALL_ROLES } from '#shared/constants/access-role.constants';

const router = express.Router();

router.use(authenticate);
router.get('/me/profile', getMyProfileController);
router.patch(
  '/me/navigation-mode',
  validateBody(updateMyNavigationModeBodySchema),
  updateMyNavigationModeController
);

router.get(
  '/',
  authorize(ALL_ROLES),
  validateQuery(getUsersQuerySchema),
  getUsersController
);
router.get(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  getUserByIdController
);
router.put(
  '/:id/roles',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  validateBody(replaceUserRolesBodySchema),
  replaceUserRolesController
);
router.patch(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  validateBody(updateUserBodySchema),
  updateUserController
);
router.delete(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  deleteUserController
);

export default router;
