import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';
import { validateParams } from '#shared/middlewares/validation.middleware';

import { baTypeIdParamsSchema } from '../ba-record/ba-record.validation.js';
import { approveBaController, rejectBaController } from './ba-approval.controller.js';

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

export default router;
