import express from 'express';

import {
  emptyUpdateQuerySchema,
  updateIdParamsSchema,
} from '#modules/update/update.validation';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import { adminUpdateControllers as controller } from './update.controller.js';
import {
  createUpdateBodySchema,
  emptyUpdateBodySchema,
  listAdminUpdatesQuerySchema,
  patchUpdateBodySchema,
  publishUpdateBodySchema,
} from './update.validation.js';

const router = express.Router();
router.get('/', validateQuery(listAdminUpdatesQuerySchema), controller.list);
router.get(
  '/base-versions',
  validateQuery(emptyUpdateQuerySchema),
  controller.baseVersions
);
router.post(
  '/',
  validateQuery(emptyUpdateQuerySchema),
  validateBody(createUpdateBodySchema),
  controller.create
);
router.get(
  '/:id',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  controller.detail
);
router.patch(
  '/:id',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(patchUpdateBodySchema),
  controller.patch
);
router.delete(
  '/:id',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(emptyUpdateBodySchema),
  controller.delete
);
router.post(
  '/:id/publish',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(publishUpdateBodySchema),
  controller.publish
);
router.post(
  '/:id/cancel-schedule',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(emptyUpdateBodySchema),
  controller.cancelSchedule
);
router.post(
  '/:id/withdraw',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(emptyUpdateBodySchema),
  controller.withdraw
);
router.post(
  '/:id/stop-modal',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  validateBody(emptyUpdateBodySchema),
  controller.stopModal
);
export default router;
