import express from 'express';

import {
  listRecordEmailRecipientsController,
  listRecordEmailsController,
  sendRecordEmailController,
} from '#modules/branch-audit-reports/bar-record-email/bar-record-email.controller';
import { recordEmailSchema } from '#modules/branch-audit-reports/bar-record-email/bar-record-email.validation';
import { authenticate } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  completeRecordController,
  createRecordController,
  deleteAttachmentController,
  downloadAttachmentController,
  getAccessController,
  getRecordController,
  listAvailableTypesController,
  listRecordsController,
  saveResponseController,
  submitRecordController,
  submitResponseController,
  submitReviewController,
  updateRecordController,
  uploadAttachmentController,
} from './bar-record.controller.js';
import { uploadBarAttachmentMiddleware } from './bar-record.upload.middleware.js';
import {
  attachmentParamsSchema,
  createRecordSchema,
  idParamsSchema,
  listRecordsSchema,
  responseSchema,
  reviewSchema,
  sectionParamsSchema,
  updateRecordSchema,
} from './bar-record.validation.js';

const router = express.Router();
router.use(authenticate);
router.get('/available-types', listAvailableTypesController);
router.get('/access', getAccessController);
router.get('/', validateQuery(listRecordsSchema), listRecordsController);
router.post('/', validateBody(createRecordSchema), createRecordController);
router.get('/:id/email-recipients', validateParams(idParamsSchema), listRecordEmailRecipientsController);
router.get('/:id/emails', validateParams(idParamsSchema), listRecordEmailsController);
router.post('/:id/emails', validateParams(idParamsSchema), validateBody(recordEmailSchema), sendRecordEmailController);
router.post(
  '/:id/sections/:sectionId/attachments',
  validateParams(sectionParamsSchema),
  uploadBarAttachmentMiddleware,
  uploadAttachmentController
);
router.get(
  '/:id/sections/:sectionId/attachments/:attachmentId',
  validateParams(attachmentParamsSchema),
  downloadAttachmentController
);
router.delete(
  '/:id/sections/:sectionId/attachments/:attachmentId',
  validateParams(attachmentParamsSchema),
  deleteAttachmentController
);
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
