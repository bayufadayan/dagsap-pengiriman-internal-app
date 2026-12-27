import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBaApprovalFlowController,
  getBaApprovalFlowController,
  listBaApprovalFlowsController,
  patchBaApprovalFlowController,
  setDefaultBaApprovalFlowController,
} from './ba-approval-flow.controller.js';
import {
  createFlowSchema,
  flowQuerySchema,
  idParamsSchema,
  patchFlowSchema,
} from './ba-approval-flow.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(flowQuerySchema), listBaApprovalFlowsController);
router.post('/', admin, validateBody(createFlowSchema), createBaApprovalFlowController);
router.get('/:id', admin, validateParams(idParamsSchema), getBaApprovalFlowController);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchFlowSchema),
  patchBaApprovalFlowController
);
router.post(
  '/:id/set-default',
  admin,
  validateParams(idParamsSchema),
  setDefaultBaApprovalFlowController
);

export default router;
