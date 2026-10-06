import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  cancelShipmentController,
  confirmShipmentReceivedController,
  createShipmentController,
  forceConfirmShipmentReceivedController,
  getIncomingShipmentsController,
  getMyShipmentsController,
  getShipmentBoxQueueController,
  getShipmentDetailController,
  getShipmentDetailForViewController,
  getShipmentTrackingByCodeController,
} from './shipment.controller.js';
import {
  cancelShipmentParamsSchema,
  confirmShipmentParamsSchema,
  createShipmentBodySchema,
  forceConfirmShipmentBodySchema,
  getShipmentDetailParamsSchema,
  getShipmentsQuerySchema,
  getShipmentTrackingParamsSchema,
} from './shipment.validation.js';

const router = express.Router();

router.get(
  '/tracking/:code',
  validateParams(getShipmentTrackingParamsSchema),
  getShipmentTrackingByCodeController
);

router.use(authenticate);
router.get('/my', validateQuery(getShipmentsQuerySchema), getMyShipmentsController);
router.get(
  '/incoming',
  validateQuery(getShipmentsQuerySchema),
  getIncomingShipmentsController
);
router.get('/box-queue', authorize([ROLE.PIC]), getShipmentBoxQueueController);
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
router.post(
  '/:id/force-confirm',
  validateParams(confirmShipmentParamsSchema),
  validateBody(forceConfirmShipmentBodySchema),
  forceConfirmShipmentReceivedController
);
router.post(
  '/:id/cancel',
  validateParams(cancelShipmentParamsSchema),
  cancelShipmentController
);

export default router;
