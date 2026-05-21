import express from 'express';
import { login, register } from '#controllers/auth.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.post('/login', login);
router.post('/register', authenticate, authorize('ADMIN'), register);

export default router;
