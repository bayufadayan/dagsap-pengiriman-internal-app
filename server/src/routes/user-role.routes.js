import express from 'express';
import {
    createUserRole,
    getAllUserRoles,
    getUserRolesByUserId,
    getUserRoleById,
    updateUserRoleById,
    deleteUserRoleById,
} from '#controllers/user-role.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';
import { ROLE } from '#constants/enums.constants';

const router = express.Router();

router.use(authenticate);

router.get('/', authorize(ROLE.SUPER_ADMIN), getAllUserRoles);
router.post('/', authorize(ROLE.SUPER_ADMIN), createUserRole);

router.get('/user/:userId', authorize(ROLE.SUPER_ADMIN), getUserRolesByUserId);

router.get('/:id', authorize(ROLE.SUPER_ADMIN), getUserRoleById);
router.patch('/:id', authorize(ROLE.SUPER_ADMIN), updateUserRoleById);
router.delete('/:id', authorize(ROLE.SUPER_ADMIN), deleteUserRoleById);

export default router;
