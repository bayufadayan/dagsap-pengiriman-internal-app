import express from 'express';

import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import {
  acceptCourierShipmentController,
  deliverCourierShipmentController,
  getCourierManualTakeOptionsController,
  getCourierOptionsController,
  manualTakeCourierShipmentsController,
  startCourierShipmentDeliveryController,
} from './courier.controller.js';
import {
  courierShipmentParamsSchema,
  deliverCourierShipmentBodySchema,
  manualTakeCourierShipmentsBodySchema,
} from './courier.validation.js';

const router = express.Router();

router.use(authenticate);
router.get(
  '/options',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  getCourierOptionsController
);
router.get(
  '/manual-take/options',
  authorize([ROLE.COURIER]),
  getCourierManualTakeOptionsController
);
router.post(
  '/manual-take',
  authorize([ROLE.COURIER]),
  validateBody(manualTakeCourierShipmentsBodySchema),
  manualTakeCourierShipmentsController
);
router.post(
  '/shipments/:id/accept',
  authorize([ROLE.COURIER]),
  validateParams(courierShipmentParamsSchema),
  acceptCourierShipmentController
);
router.post(
  '/shipments/:id/start-delivery',
  authorize([ROLE.COURIER]),
  validateParams(courierShipmentParamsSchema),
  startCourierShipmentDeliveryController
);
router.post(
  '/shipments/:id/deliver',
  authorize([ROLE.COURIER]),
  validateParams(courierShipmentParamsSchema),
  uploadImagesMiddleware,
  validateBody(deliverCourierShipmentBodySchema),
  deliverCourierShipmentController
);

export default router;
