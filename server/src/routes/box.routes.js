import { Router } from 'express';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';
import {
  searchBoxes,
  getAllBoxes,
  getBoxById,
  updateBoxById,
  deleteBoxById
} from '#controllers/box.controller';

const router = Router();

router.use(authenticate);
router.use(authorize(ROLE.SUPER_ADMIN));

router.get('/search', searchBoxes);
router.get('/', getAllBoxes);
router.get('/:id', getBoxById);
router.patch('/:id', updateBoxById);
router.put('/:id', updateBoxById);
router.delete('/:id', deleteBoxById);

export default router;
