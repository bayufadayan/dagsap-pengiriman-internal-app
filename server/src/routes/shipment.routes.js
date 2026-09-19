import { Router } from 'express';

import { ROLE } from '#constants/enums.constants';
import {
  cancelShipment,
  completeShipmentByAdmin,
  confirmShipmentReceived,
  createComplaint,
  createDeliveryProof,
  createReturnShipment,
  createShipment,
  deleteShipmentById,
  getAllShipments,
  getBoxQueueShipments,
  getDeliveryProofsByShipment,
  getMyIncomingShipments,
  getMyShipments,
  getReturnShipments,
  getShipmentById,
  getShipmentDetailById,
  getShipmentTrackingById,
  searchShipments,
  updateShipmentById,
} from '#controllers/shipment.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = Router();
const operationalRoles = [ROLE.SUPER_ADMIN, ROLE.USER, ROLE.PIC, ROLE.DRIVER];

router.use(authenticate);

// Endpoint operasional shipment
router.post('/', authorize(...operationalRoles), createShipment);
router.get('/my', authorize(...operationalRoles), getMyShipments);
router.get(
  '/incoming/my',
  authorize(...operationalRoles),
  getMyIncomingShipments
);
router.get(
  '/box-queue',
  authorize(ROLE.SUPER_ADMIN, ROLE.PIC),
  getBoxQueueShipments
);

// Base endpoint admin
router.get('/search', authorize(ROLE.SUPER_ADMIN), searchShipments);
router.get('/', authorize(ROLE.SUPER_ADMIN), getAllShipments);
router.get('/:id', authorize(ROLE.SUPER_ADMIN), getShipmentById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateShipmentById);
router.put('/:id', authorize(ROLE.SUPER_ADMIN), updateShipmentById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteShipmentById);
router.post(
  '/:id/complete',
  authorize(ROLE.SUPER_ADMIN),
  completeShipmentByAdmin
);

router.get(
  '/:id/detail',
  authorize(...operationalRoles),
  getShipmentDetailById
);
router.get(
  '/:id/tracking',
  authorize(...operationalRoles),
  getShipmentTrackingById
);
router.get('/:id/returns', authorize(...operationalRoles), getReturnShipments);
router.get(
  '/:id/delivery-proofs',
  authorize(...operationalRoles),
  getDeliveryProofsByShipment
);
router.post(
  '/:id/confirm-received',
  authorize(...operationalRoles),
  confirmShipmentReceived
);
router.post('/:id/cancel', authorize(...operationalRoles), cancelShipment);
router.post(
  '/:id/create-return',
  authorize(...operationalRoles),
  createReturnShipment
);
router.post('/:id/complaints', authorize(...operationalRoles), createComplaint);
router.post(
  '/:id/delivery-proofs',
  authorize(...operationalRoles),
  createDeliveryProof
);
export default router;
