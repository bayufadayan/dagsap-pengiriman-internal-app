import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBaRecordController,
  getAvailableBaTypeController,
  getBaRecordDetailController,
  listAvailableBaTypesController,
  listMyBaRecordsController,
} from './ba-record.controller.js';
import {
  baTypeIdParamsSchema,
  createBaRecordSchema,
  listBaRecordsQuerySchema,
} from './ba-record.validation.js';

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateBody(createBaRecordSchema),
  createBaRecordController
);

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

router.get(
  '/:id',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  getBaRecordDetailController
);

export default router;
