import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchComplaints,
  getAllComplaints,
  getComplaintById,
  getComplaintDetail,
  assignComplaint,
  resolveComplaint,
  closeComplaint,
  updateComplaintById,
  deleteComplaintById,
} from '#controllers/complaint.controller';

const router = Router();
const complaintOperationalRoles = [ROLE.SUPER_ADMIN, ROLE.PIC, ROLE.USER];
const complaintHandlerRoles = [ROLE.SUPER_ADMIN, ROLE.PIC];

router.use(authenticate);

// Endpoint operasional complaint
router.get('/:id/detail', authorize(...complaintOperationalRoles), getComplaintDetail);
router.post('/:id/assign', authorize(...complaintHandlerRoles), assignComplaint);
router.post('/:id/resolve', authorize(...complaintHandlerRoles), resolveComplaint);
router.post('/:id/close', authorize(...complaintOperationalRoles), closeComplaint);

// Base endpoint admin
router.get('/search', authorize(ROLE.SUPER_ADMIN), searchComplaints);
router.get('/', authorize(ROLE.SUPER_ADMIN), getAllComplaints);
router.get('/:id', authorize(ROLE.SUPER_ADMIN), getComplaintById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateComplaintById);
router.put('/:id', authorize(ROLE.SUPER_ADMIN), updateComplaintById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteComplaintById);

export default router;
