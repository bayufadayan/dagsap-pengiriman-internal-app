import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  searchUsers,
  getDrivers,
  getDriverAssignmentOptions,
} from '#controllers/user.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';

const router = express.Router();

router.use(authenticate);
router.get('/me', getMyProfile);
router.patch('/me', updateMyProfile);
router.get('/search', authorize(ROLE.SUPER_ADMIN, ROLE.USER), searchUsers);
router.get(
  '/drivers/assignment-options',
  authorize(ROLE.SUPER_ADMIN, ROLE.PIC),
  getDriverAssignmentOptions
);
router.get('/drivers', authorize(ROLE.SUPER_ADMIN, ROLE.PIC), getDrivers);

router.get('/', authorize(ROLE.SUPER_ADMIN), getAllUsers);

router.get('/:id', authorize(ROLE.SUPER_ADMIN), getUserById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateUserById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteUserById);

export default router;
