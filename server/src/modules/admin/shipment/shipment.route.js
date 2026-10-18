import express from 'express';

import { validateBody, validateParams, validateQuery } from '#shared/middlewares/validation.middleware';

import * as controller from './shipment.controller.js';
import {
  adminCreateItem, adminCreateShipment, adminUpdateItem, adminUpdateShipment,
  forceConfirmBody, itemParams, reasonBody, shipmentListQuery, shipmentParams,
  trackingListQuery, trackingParams,
} from './shipment.validation.js';

const router = express.Router();

router.get('/shipments', validateQuery(shipmentListQuery), controller.listShipments);
router.post('/shipments', validateBody(adminCreateShipment), controller.createShipment);
router.get('/shipments/:id', validateParams(shipmentParams), controller.getShipment);
router.patch('/shipments/:id', validateParams(shipmentParams), validateBody(adminUpdateShipment), controller.updateShipment);
router.post('/shipments/:id/items', validateParams(shipmentParams), validateBody(adminCreateItem), controller.createItem);
router.patch('/shipments/:id/items/:itemId', validateParams(itemParams), validateBody(adminUpdateItem), controller.updateItem);
router.delete('/shipments/:id/items/:itemId', validateParams(itemParams), validateBody(reasonBody), controller.deleteItem);
router.post('/shipments/:id/cancel', validateParams(shipmentParams), validateBody(reasonBody), controller.cancelShipment);
router.post('/shipments/:id/confirm', validateParams(shipmentParams), validateBody(reasonBody), controller.confirmShipment);
router.post('/shipments/:id/force-confirm', validateParams(shipmentParams), validateBody(forceConfirmBody), controller.forceConfirmShipment);

router.get('/tracking', validateQuery(trackingListQuery), controller.listTracking);
router.get('/tracking/:id', validateParams(trackingParams), controller.getTracking);
router.post('/tracking/:id/annotations', validateParams(trackingParams), validateBody(reasonBody), controller.annotateTracking);

export default router;
