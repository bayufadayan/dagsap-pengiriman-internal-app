import express from 'express';

import { validateBody, validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import { adminMasterControllers as controller } from './master.controller.js';
import {
  createLocationSchema,
  createUserSchema,
  idParamsSchema,
  listQuerySchema,
  relatedQuerySchema,
  updateLocationSchema,
  updateUserRolesSchema,
  updateUserSchema,
} from './master.validation.js';

const router = express.Router();

router.get('/locations', validateQuery(listQuerySchema), controller.listLocations);
router.get('/locations/summary', controller.locationSummary);
router.post('/locations', validateBody(createLocationSchema), controller.createLocation);
router.get('/locations/:id', validateParams(idParamsSchema), controller.getLocation);
router.patch('/locations/:id', validateParams(idParamsSchema), validateBody(updateLocationSchema), controller.updateLocation);
router.delete('/locations/:id', validateParams(idParamsSchema), controller.deleteLocation);
router.get('/locations/:id/related', validateParams(idParamsSchema), validateQuery(relatedQuerySchema), controller.locationRelated);

router.get('/users', validateQuery(listQuerySchema), controller.listUsers);
router.get('/users/role-summary', controller.roleSummary);
router.post('/users', validateBody(createUserSchema), controller.createUser);
router.get('/users/:id', validateParams(idParamsSchema), controller.getUser);
router.patch('/users/:id', validateParams(idParamsSchema), validateBody(updateUserSchema), controller.updateUser);
router.put('/users/:id/roles', validateParams(idParamsSchema), validateBody(updateUserRolesSchema), controller.updateRoles);
router.delete('/users/:id', validateParams(idParamsSchema), controller.deleteUser);
router.get('/users/:id/related', validateParams(idParamsSchema), validateQuery(relatedQuerySchema), controller.userRelated);

export default router;
