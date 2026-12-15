import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBarSectionController,
  deleteBarSectionController,
  getBarSectionController,
  listBarSectionsController,
  patchBarSectionController,
} from './bar-section.controller.js';
import {
  createBarSectionSchema,
  emptyQuerySchema,
  idParamsSchema,
  patchBarSectionSchema,
} from './bar-section.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBarSectionsController);
router.post('/', admin, validateBody(createBarSectionSchema), createBarSectionController);
router.get('/:id', admin, validateParams(idParamsSchema), getBarSectionController);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchBarSectionSchema),
  patchBarSectionController
);
router.delete('/:id', admin, validateParams(idParamsSchema), deleteBarSectionController);

export default router;
