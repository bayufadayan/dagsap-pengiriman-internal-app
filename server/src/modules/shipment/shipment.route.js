import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
} from '#shared/middlewares/validation.middleware';

import {
  createShipmentController,
  getShipmentDetailController,
  getShipmentDetailForViewController,
} from './shipment.controller.js';
import {
  createShipmentBodySchema,
  getShipmentDetailParamsSchema,
} from './shipment.validation.js';

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize([ROLE.USER, ROLE.PIC, ROLE.DRIVER]),
  validateBody(createShipmentBodySchema),
  createShipmentController
);
router.get(
  '/:id',
  authenticate,
  validateParams(getShipmentDetailParamsSchema),
  getShipmentDetailController
);

router.get(
  '/:id/view',
  authenticate,
  validateParams(getShipmentDetailParamsSchema),
  getShipmentDetailForViewController
);

export default router;
