import express from 'express';

import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';
import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  acceptCourierShipmentController,
  deliverCourierShipmentController,
  getCourierHistoryController,
  getCourierManualTakeOptionsController,
  getCourierOptionsController,
  manualTakeCourierShipmentsController,
} from './courier.controller.js';
import {
  courierShipmentParamsSchema,
  deliverCourierShipmentBodySchema,
  getCourierHistoryQuerySchema,
  manualTakeCourierShipmentsBodySchema,
} from './courier.validation.js';

const router = express.Router();

router.use(authenticate);
router.get(
  '/history',
  authorize([ROLE.COURIER]),
  validateQuery(getCourierHistoryQuerySchema),
  getCourierHistoryController
);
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
  '/shipments/:id/deliver',
  authorize([ROLE.COURIER]),
  validateParams(courierShipmentParamsSchema),
  uploadImagesMiddleware,
  validateBody(deliverCourierShipmentBodySchema),
  deliverCourierShipmentController
);

export default router;
