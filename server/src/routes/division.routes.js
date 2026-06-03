import express from 'express';
import {
  searchDivisions,
  getAllDivisions,
  getDivisionById,
  createDivision,
  updateDivision,
  deleteDivision,
} from '#controllers/division.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize('ADMIN', 'USER'), searchDivisions);

router.get('/', authorize('ADMIN'), getAllDivisions);
router.post('/', authorize('ADMIN'), createDivision);
router.get('/:id', authorize('ADMIN'), getDivisionById);
router.patch('/:id', authorize('ADMIN'), updateDivision);
router.delete('/:id', authorize('ADMIN'), deleteDivision);

export default router;
