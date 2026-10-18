import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import {
  getAdminAuditLogByIdController,
  getAdminAuditLogsController,
} from './admin.controller.js';
import {
  getAdminAuditLogParamsSchema,
  getAdminAuditLogsQuerySchema,
} from './admin.validation.js';

const router = express.Router();

router.use(authenticate, authorize([ROLE.SUPER_ADMIN]));

router.get(
  '/audit-logs',
  validateQuery(getAdminAuditLogsQuerySchema),
  getAdminAuditLogsController
);

router.get(
  '/audit-logs/:id',
  validateParams(getAdminAuditLogParamsSchema),
  getAdminAuditLogByIdController
);

export default router;
