import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchComplaints,
  getAllComplaints,
  getComplaintById,
  updateComplaintById,
  deleteComplaintById
} from '#controllers/complaint.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchComplaints);
router.get('/', getAllComplaints);
router.get('/:id', getComplaintById);
router.patch('/:id', updateComplaintById);
router.put('/:id', updateComplaintById);
router.delete('/:id', deleteComplaintById);

export default router;
