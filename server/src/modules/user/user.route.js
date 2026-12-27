import express from 'express';

import { adminMasterControllers } from '#modules/admin/master/master.controller';
import {
  updateUserRolesSchema,
  updateUserSchema,
} from '#modules/admin/master/master.validation';
import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ALL_ROLES } from '#shared/constants/access-role.constants';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  getMyProfileController,
  getUserByIdController,
  getUsersController,
  updateMyNavigationModeController,
  updateMySignatureController,
} from './user.controller.js';
import {
  getUserByIdParamsSchema,
  getUsersQuerySchema,
  updateMyNavigationModeBodySchema,
} from './user.validation.js';

const router = express.Router();

router.use(authenticate);
router.get('/me/profile', getMyProfileController);
router.put('/me/signature', uploadImagesMiddleware, updateMySignatureController);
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
  validateBody(updateUserRolesSchema),
  adminMasterControllers.updateRoles
);
router.patch(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  validateBody(updateUserSchema),
  adminMasterControllers.updateUser
);
router.delete(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  adminMasterControllers.deleteUser
);

export default router;
