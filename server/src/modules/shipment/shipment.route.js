import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody } from '#shared/middlewares/validation.middleware';

import { createShipmentController } from './shipment.controller.js';
import { createShipmentBodySchema } from './shipment.validation.js';

const router = express.Router();

router.post(
  '/',
  authenticate,
  authorize([ROLE.USER, ROLE.PIC, ROLE.DRIVER]),
  validateBody(createShipmentBodySchema),
  createShipmentController
);

export default router;
