import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchDeliveryProofs,
  getAllDeliveryProofs,
  getDeliveryProofById,
  updateDeliveryProofById,
  deleteDeliveryProofById,
  createDeliveryProof,
} from '#controllers/delivery-proof.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN, ROLE.DRIVER, ROLE.PIC));

router.get('/search', searchDeliveryProofs);
router.get('/', getAllDeliveryProofs);
router.post('/', createDeliveryProof);
router.get('/:id', getDeliveryProofById);
router.patch('/:id', updateDeliveryProofById);
router.put('/:id', updateDeliveryProofById);
router.delete('/:id', deleteDeliveryProofById);

export default router;
