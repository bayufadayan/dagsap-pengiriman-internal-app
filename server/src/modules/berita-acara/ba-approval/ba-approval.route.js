import express from 'express';
import z from 'zod';

import { authenticate } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import { baTypeIdParamsSchema } from '../ba-record/ba-record.validation.js';
import { approveBaController, rejectBaController, requestBaRevisionController } from './ba-approval.controller.js';

const router = express.Router();

router.post(
  '/:id/approve',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  approveBaController
);
router.post(
  '/:id/reject',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  rejectBaController
);

router.post(
  '/:id/request-revision',
  authenticate,
  validateParams(baTypeIdParamsSchema),
  validateBody(z.object({ note: z.string().trim().min(1).max(2000) }).strict()),
  requestBaRevisionController
);

export default router;
