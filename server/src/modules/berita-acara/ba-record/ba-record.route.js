import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';
import { validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import {
  getAvailableBaTypeController,
  listAvailableBaTypesController,
  listMyBaRecordsController,
} from './ba-record.controller.js';
import { baTypeIdParamsSchema, listBaRecordsQuerySchema } from './ba-record.validation.js';

const router = express.Router();

router.get('/available-types', authenticate, listAvailableBaTypesController);
router.get(
  '/available-types/:id',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  getAvailableBaTypeController
);

router.get(
  '/',
  authenticate,
  validateQuery(listBaRecordsQuerySchema),
  listMyBaRecordsController
);

export default router;
