import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  completeRecordController,
  createRecordController,
  getRecordController,
  listAvailableTypesController,
  listRecordsController,
  saveResponseController,
  submitRecordController,
  submitResponseController,
  submitReviewController,
  updateRecordController,
} from './bar-record.controller.js';
import {
  createRecordSchema,
  idParamsSchema,
  listRecordsSchema,
  responseSchema,
  reviewSchema,
  updateRecordSchema,
} from './bar-record.validation.js';

const router = express.Router();
router.use(authenticate);
router.get('/available-types', listAvailableTypesController);
router.get('/', validateQuery(listRecordsSchema), listRecordsController);
router.post('/', validateBody(createRecordSchema), createRecordController);
router.get('/:id', validateParams(idParamsSchema), getRecordController);
router.patch(
  '/:id',
  validateParams(idParamsSchema),
  validateBody(updateRecordSchema),
  updateRecordController
);
router.post('/:id/submit', validateParams(idParamsSchema), submitRecordController);
router.put(
  '/:id/response',
  validateParams(idParamsSchema),
  validateBody(responseSchema),
  saveResponseController
);
router.post(
  '/:id/response/submit',
  validateParams(idParamsSchema),
  validateBody(responseSchema),
  submitResponseController
);
router.post(
  '/:id/review/submit',
  validateParams(idParamsSchema),
  validateBody(reviewSchema),
  submitReviewController
);
router.post('/:id/complete', validateParams(idParamsSchema), completeRecordController);

export default router;
