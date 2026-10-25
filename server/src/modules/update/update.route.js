import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';
import { validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import {
  getLatestUpdateController,
  getUpdateController,
  listUpdatesController,
} from './update.controller.js';
import {
  emptyUpdateQuerySchema,
  listUpdatesQuerySchema,
  updateIdParamsSchema,
} from './update.validation.js';

const router = express.Router();
router.use(authenticate);
router.get('/latest', validateQuery(emptyUpdateQuerySchema), getLatestUpdateController);
router.get('/', validateQuery(listUpdatesQuerySchema), listUpdatesController);
router.get(
  '/:id',
  validateParams(updateIdParamsSchema),
  validateQuery(emptyUpdateQuerySchema),
  getUpdateController
);
export default router;
