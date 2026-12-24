import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '#shared/middlewares/validation.middleware';

import {
  createBaTypeController,
  downloadBaTypeTemplateController,
  getBaTypeController,
  listBaTypesController,
  patchBaTypeController,
  uploadBaTypeTemplateController,
} from './ba-type.controller.js';
import { uploadBaTypeTemplateMiddleware } from './ba-type.upload.middleware.js';
import {
  createTypeSchema,
  emptyQuerySchema,
  idParamsSchema,
  patchTypeSchema,
} from './ba-type.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/', admin, validateQuery(emptyQuerySchema), listBaTypesController);
router.post(
  '/template',
  admin,
  uploadBaTypeTemplateMiddleware,
  uploadBaTypeTemplateController
);
router.post('/', admin, validateBody(createTypeSchema), createBaTypeController);
router.get('/:id/template', admin, validateParams(idParamsSchema), downloadBaTypeTemplateController);
router.get('/:id', admin, validateParams(idParamsSchema), getBaTypeController);
router.patch(
  '/:id',
  admin,
  validateParams(idParamsSchema),
  validateBody(patchTypeSchema),
  patchBaTypeController
);

export default router;
