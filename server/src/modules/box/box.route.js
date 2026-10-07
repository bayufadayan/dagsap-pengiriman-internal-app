import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBoxController,
  getBoxShipmentsController,
  getManageBoxesController,
} from './box.controller.js';
import {
  createBoxBodySchema,
  getBoxShipmentsParamsSchema,
  getBoxShipmentsQuerySchema,
} from './box.validation.js';

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize([ROLE.SUPER_ADMIN, ROLE.PIC]),
  validateBody(createBoxBodySchema),
  createBoxController
);
router.get('/manage', authenticate, authorize([ROLE.PIC]), getManageBoxesController);
router.get(
  '/:id/shipments',
  authenticate,
  authorize([ROLE.PIC]),
  validateParams(getBoxShipmentsParamsSchema),
  validateQuery(getBoxShipmentsQuerySchema),
  getBoxShipmentsController
);

export default router;
