import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
} from '#controllers/user.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);
router.get('/me', getMyProfile);
router.patch('/me', updateMyProfile);

// router.use(authorize('ADMIN'));
// router.get('/', getAllUsers);

router.get('/', authorize('ADMIN'), getAllUsers);
router.get('/:id', authorize('ADMIN'), getUserById);
router.patch('/:id', authorize('ADMIN'), updateUserById);
router.delete('/:id', authorize('ADMIN'), deleteUserById);

export default router;
