import express from 'express';
import { login, register, refreshSession, changePassword } from '#controllers/auth.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refreshSession);
router.post('/register', authenticate, authorize('ADMIN'), register);
router.post('/change-password', authenticate, changePassword);

export default router;
