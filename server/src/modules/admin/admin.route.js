import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';

import masterRoutes from './master/master.route.js';
import shipmentRoutes from './shipment/shipment.route.js';
import operationsRoutes from './operations/operations.route.js';
import supportRoutes from './support/support.route.js';
import dashboardRoutes from './dashboard/dashboard.route.js';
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
router.use('/', masterRoutes);
router.use('/', shipmentRoutes);
router.use('/', operationsRoutes);
router.use('/', supportRoutes);
router.use('/', dashboardRoutes);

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
