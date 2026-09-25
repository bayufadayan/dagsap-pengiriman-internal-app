// base service (CRUD):
// - get all user ✅
// - get by id ✅
// - create new user
// - update by id
// - delete by id

// another service:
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
  createUserController,
  deleteUserController,
  getUserByIdController,
  getUsersController,
  updateUserController,
} from './user.controller.js';
import {
  createUserBodySchema,
  getUserByIdParamsSchema,
  getUsersQuerySchema,
  updateUserBodySchema,
} from './user.validation.js';

const router = express.Router();

router.use(authenticate);
router.get(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateQuery(getUsersQuerySchema),
  getUsersController
);
router.get(
  '/:id',
  authorize([ROLE.SUPER_ADMIN]),
  validateParams(getUserByIdParamsSchema),
  getUserByIdController
);
router.post(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateBody(createUserBodySchema),
  createUserController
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
