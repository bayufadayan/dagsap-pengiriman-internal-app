// base service (CRUD):
// - get all user ✅
// - get by id
// - update by id
// - delete by id

// another service:
// - get my profile
// - search user
// - get user by role (role default dan roles)

import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateQuery } from '#shared/middlewares/validation.middleware';

import { getUsersController } from './user.controller.js';
import { getUsersQuerySchema } from './user.validation.js';

const router = express.Router();

router.use(authenticate);
router.get(
  '/',
  authorize([ROLE.SUPER_ADMIN]),
  validateQuery(getUsersQuerySchema),
  getUsersController
);

export default router;
