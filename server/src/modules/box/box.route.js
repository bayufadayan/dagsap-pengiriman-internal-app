import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import { getBoxShipmentsController, getManageBoxesController } from './box.controller.js';
import {
  getBoxShipmentsParamsSchema,
  getBoxShipmentsQuerySchema,
} from './box.validation.js';

const router = express.Router();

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
