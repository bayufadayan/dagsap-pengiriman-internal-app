import express from 'express';
import {
  searchPositions,
  getAllPositions,
  getPositionById,
  createPosition,
  updatePosition,
  deletePosition,
} from '#controllers/position.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize('ADMIN', 'USER'), searchPositions);

router.get('/', authorize('ADMIN'), getAllPositions);
router.post('/', authorize('ADMIN'), createPosition);
router.get('/:id', authorize('ADMIN'), getPositionById);
router.patch('/:id', authorize('ADMIN'), updatePosition);
router.delete('/:id', authorize('ADMIN'), deletePosition);

export default router;
