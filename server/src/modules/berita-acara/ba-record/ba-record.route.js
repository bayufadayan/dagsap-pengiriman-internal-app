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
  submitBaRevisionController,
} from './ba-record.controller.js';
import { uploadBaRecordAttachments } from './ba-record.upload.middleware.js';
import {
  baTypeIdParamsSchema,
  createBaRecordSchema,
  listBaRecordsQuerySchema,
  submitBaRevisionSchema,
} from './ba-record.validation.js';

const router = express.Router();

router.post(
  '/',
  authenticate,
  uploadBaRecordAttachments,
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

router.post(
  '/:id/submit-revision',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  uploadBaRecordAttachments,
  validateBody(submitBaRevisionSchema),
  submitBaRevisionController
);

export default router;
