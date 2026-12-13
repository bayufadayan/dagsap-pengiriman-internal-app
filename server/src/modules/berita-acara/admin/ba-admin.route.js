import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { validateBody, validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import { baAdminControllers as controller } from './ba-admin.controller.js';
import {
  createFlowSchema,
  createMappingSchema,
  createTypeSchema,
  emptyQuerySchema,
  flowQuerySchema,
  idParamsSchema,
  mappingQuerySchema,
  patchFlowSchema,
  patchMappingSchema,
  patchTypeSchema,
  replaceUserRolesSchema,
  userIdParamsSchema,
  userRoleSchema,
} from './ba-admin.validation.js';

const router = express.Router();
const admin = [authenticate, authorize([ROLE.SUPER_ADMIN])];

router.get('/user-roles', admin, validateQuery(emptyQuerySchema), controller.listUserRoles);
router.post('/user-roles', admin, validateBody(userRoleSchema), controller.createUserRole);
router.put('/user-roles/:userId', admin, validateParams(userIdParamsSchema), validateBody(replaceUserRolesSchema), controller.replaceUserRoles);
router.delete('/user-roles/:id', admin, validateParams(idParamsSchema), controller.deleteUserRole);

router.get('/types', admin, validateQuery(emptyQuerySchema), controller.listTypes);
router.get('/types/:id', admin, validateParams(idParamsSchema), controller.getType);
router.post('/types', admin, validateBody(createTypeSchema), controller.createType);
router.patch('/types/:id', admin, validateParams(idParamsSchema), validateBody(patchTypeSchema), controller.patchType);

router.get('/flows', admin, validateQuery(flowQuerySchema), controller.listFlows);
router.get('/flows/:id', admin, validateParams(idParamsSchema), controller.getFlow);
router.post('/flows', admin, validateBody(createFlowSchema), controller.createFlow);
router.patch('/flows/:id', admin, validateParams(idParamsSchema), validateBody(patchFlowSchema), controller.patchFlow);
router.post('/flows/:id/set-default', admin, validateParams(idParamsSchema), controller.setDefaultFlow);

router.get('/mappings', admin, validateQuery(mappingQuerySchema), controller.listMappings);
router.get('/mappings/:id', admin, validateParams(idParamsSchema), controller.getMapping);
router.post('/mappings', admin, validateBody(createMappingSchema), controller.createMapping);
router.patch('/mappings/:id', admin, validateParams(idParamsSchema), validateBody(patchMappingSchema), controller.patchMapping);
router.post('/mappings/:id/set-default', admin, validateParams(idParamsSchema), controller.setDefaultMapping);

export default router;
