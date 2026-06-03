import express from 'express';
import multer from 'multer';
import {
  createShipment,
  getAllShipments,
  getShipmentById,
  getShipmentByCode,
  getMyShipments,
  getIncomingShipments,
  assignDriver,
  cancelShipment,
  confirmReceive,
} from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticate);

// ── Collection routes ──────────────────────────────────────────────────────
router.post('/', authorize('ADMIN', 'USER'), upload.array('image'), createShipment);
router.get('/', authorize('ADMIN'), getAllShipments);

// ── Named sub-resource routes (must come before /:id) ──────────────────────
router.get('/my', authorize('USER', 'ADMIN'), getMyShipments);
router.get('/incoming', authorize('USER', 'ADMIN'), getIncomingShipments);
router.get('/track/:code', authenticate, getShipmentByCode);

// ── Per-shipment action routes ─────────────────────────────────────────────
router.get('/:id', authorize('ADMIN'), getShipmentById);
router.patch('/:id/assign-driver', authorize('ADMIN'), assignDriver);
router.patch('/:id/cancel', authorize('USER', 'ADMIN'), cancelShipment);

// ── Per-route action routes ────────────────────────────────────────────────
router.patch('/incoming/:routeId/confirm-receive', authorize('USER', 'ADMIN'), confirmReceive);

export default router;
