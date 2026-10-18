import express from 'express';

import { validateBody, validateParams, validateQuery } from '#shared/middlewares/validation.middleware';
import { uploadImagesMiddleware } from '#modules/upload/upload.middleware';

import * as controller from './operations.controller.js';
import {
  arriveBody, boxActionBody, boxesQuery, cancellationsQuery, changeCrewBody,
  createBoxBody, createCancellationBody, departBody, entityParams, reviewCancellationBody,
  tripsQuery, manualPickupBody,
} from './operations.validation.js';

const router = express.Router();

router.get('/boxes', validateQuery(boxesQuery), controller.listBoxes);
router.post('/boxes', validateBody(createBoxBody), controller.createBox);
router.get('/boxes/:id', validateParams(entityParams), controller.getBox);
for (const action of [
  'update', 'lock', 'unlock', 'delete', 'clear', 'add-shipments', 'remove-shipments',
  'assign-driver', 'cancel-assignment', 'unload', 'forward', 'entrust',
]) {
  router.post(`/boxes/:id/${action}`, validateParams(entityParams), validateBody(boxActionBody), controller.runBoxAction);
}

router.get('/driver-trips', validateQuery(tripsQuery), controller.listTrips);
router.post('/driver-trips/manual-pickup', validateBody(manualPickupBody), controller.manualPickup);
router.get('/driver-trips/:id', validateParams(entityParams), controller.getTrip);
router.post('/driver-trips/:id/reassign', validateParams(entityParams), validateBody(changeCrewBody), controller.reassignTrip);
router.post('/driver-trips/:id/depart', validateParams(entityParams), validateBody(departBody), controller.departTrip);
router.post('/driver-trips/:id/arrive', validateParams(entityParams), uploadImagesMiddleware, validateBody(arriveBody), controller.arriveTrip);

router.get('/pickup-cancellations', validateQuery(cancellationsQuery), controller.listCancellations);
router.post('/pickup-cancellations', validateBody(createCancellationBody), controller.createCancellation);
router.get('/pickup-cancellations/:id', validateParams(entityParams), controller.getCancellation);
for (const decision of ['approve', 'reject']) {
  router.post(`/pickup-cancellations/:id/${decision}`, validateParams(entityParams), validateBody(reviewCancellationBody), controller.reviewCancellation);
}

export default router;
