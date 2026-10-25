import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  addShipmentsToBoxController,
  assignDriverToBoxController,
  cancelDriverAssignmentController,
  clearBoxShipmentsController,
  createBoxController,
  deleteBoxController,
  entrustBoxShipmentsController,
  forwardBoxShipmentsController,
  getBoxHistoryController,
  getBoxShipmentsController,
  getForwardBoxOptionsController,
  getManageBoxesController,
  lockBoxController,
  removeShipmentsFromBoxController,
  unloadBoxShipmentsController,
  unlockBoxController,
  updateBoxDetailsController,
} from './box.controller.js';
import {
  addShipmentsToBoxBodySchema,
  assignDriverToBoxBodySchema,
  boxIdParamsSchema,
  createBoxBodySchema,
  entrustBoxShipmentsBodySchema,
  forwardBoxShipmentsBodySchema,
  getBoxHistoryQuerySchema,
  getBoxShipmentsParamsSchema,
  getBoxShipmentsQuerySchema,
  removeShipmentsFromBoxBodySchema,
  unloadBoxShipmentsBodySchema,
  updateBoxDetailsBodySchema,
  updateBoxDetailsParamsSchema,
} from './box.validation.js';

const router = express.Router();

router.get(
  '/history',
  authenticate,
  authorize([ROLE.PIC]),
  validateQuery(getBoxHistoryQuerySchema),
  getBoxHistoryController
);

router.post(
  '/',
  authenticate,
  authorize([ROLE.SUPER_ADMIN, ROLE.PIC]),
  validateBody(createBoxBodySchema),
  createBoxController
);
router.get(
  '/manage',
  authenticate,
  authorize([ROLE.SUPER_ADMIN, ROLE.PIC]),
  getManageBoxesController
);
router.get(
  '/:id/forward-options',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  getForwardBoxOptionsController
);
router.get(
  '/:id/shipments',
  authenticate,
  authorize([ROLE.PIC, ROLE.DRIVER, ROLE.SUPER_ADMIN]),
  validateParams(getBoxShipmentsParamsSchema),
  validateQuery(getBoxShipmentsQuerySchema),
  getBoxShipmentsController
);
router.patch(
  '/:id/details',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(updateBoxDetailsParamsSchema),
  validateBody(updateBoxDetailsBodySchema),
  updateBoxDetailsController
);
router.patch(
  '/:id/lock',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  lockBoxController
);
router.patch(
  '/:id/unlock',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  unlockBoxController
);
router.delete(
  '/:id/shipments',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  clearBoxShipmentsController
);
router.delete(
  '/:id',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  deleteBoxController
);
router.post(
  '/:id/shipments',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  validateBody(addShipmentsToBoxBodySchema),
  addShipmentsToBoxController
);
router.delete(
  '/:id/shipments/selected',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  validateBody(removeShipmentsFromBoxBodySchema),
  removeShipmentsFromBoxController
);
router.post(
  '/:id/driver-assignment',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  validateBody(assignDriverToBoxBodySchema),
  assignDriverToBoxController
);
router.delete(
  '/:id/driver-assignment',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(boxIdParamsSchema),
  cancelDriverAssignmentController
);
router.patch(
  '/:id/shipments/unload',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(getBoxShipmentsParamsSchema),
  validateBody(unloadBoxShipmentsBodySchema),
  unloadBoxShipmentsController
);
router.post(
  '/:id/shipments/forward',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(getBoxShipmentsParamsSchema),
  validateBody(forwardBoxShipmentsBodySchema),
  forwardBoxShipmentsController
);
router.post(
  '/:id/shipments/entrust',
  authenticate,
  authorize([ROLE.PIC, ROLE.SUPER_ADMIN]),
  validateParams(getBoxShipmentsParamsSchema),
  validateBody(entrustBoxShipmentsBodySchema),
  entrustBoxShipmentsController
);

export default router;
