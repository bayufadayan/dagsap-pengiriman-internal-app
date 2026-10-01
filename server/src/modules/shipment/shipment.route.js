import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import {
  confirmShipmentReceivedController,
  createShipmentController,
  getShipmentDetailController,
  getShipmentDetailForViewController,
} from './shipment.controller.js';
import {
  confirmShipmentParamsSchema,
  createShipmentBodySchema,
  getShipmentDetailParamsSchema,
} from './shipment.validation.js';

const router = express.Router();

router.use(authenticate);
router.post(
  '/',
  authorize([ROLE.USER, ROLE.PIC, ROLE.DRIVER]),
  validateBody(createShipmentBodySchema),
  createShipmentController
);
router.get(
  '/:id',
  validateParams(getShipmentDetailParamsSchema),
  getShipmentDetailController
);
router.get(
  '/:id/view',
  validateParams(getShipmentDetailParamsSchema),
  getShipmentDetailForViewController
);
router.post(
  '/:id/confirm',
  validateParams(confirmShipmentParamsSchema),
  confirmShipmentReceivedController
);

export default router;
