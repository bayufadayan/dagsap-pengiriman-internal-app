import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams } from '#shared/middlewares/validation.middleware';

import {
  getSectionTypesController,
  getTypeSectionsController,
  replaceSectionTypesController,
  replaceTypeSectionsController,
} from './bar-type-section.controller.js';
import {
  replaceSectionTypesSchema,
  replaceTypeSectionsSchema,
  sectionIdParamsSchema,
  typeIdParamsSchema,
} from './bar-type-section.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get(
  '/types/:id/sections',
  admin,
  validateParams(typeIdParamsSchema),
  getTypeSectionsController
);
router.put(
  '/types/:id/sections',
  admin,
  validateParams(typeIdParamsSchema),
  validateBody(replaceTypeSectionsSchema),
  replaceTypeSectionsController
);
router.get(
  '/sections/:id/types',
  admin,
  validateParams(sectionIdParamsSchema),
  getSectionTypesController
);
router.put(
  '/sections/:id/types',
  admin,
  validateParams(sectionIdParamsSchema),
  validateBody(replaceSectionTypesSchema),
  replaceSectionTypesController
);

export default router;
