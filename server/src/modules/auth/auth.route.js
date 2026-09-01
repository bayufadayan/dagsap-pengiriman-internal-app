import express from 'express';
import { loginLimiter } from '#shared/middlewares/rate-limit.middleware';
import { loginController } from './auth.controller.js';

const router = express.Router();

router.post('/login', loginLimiter, loginController);

export default router;
