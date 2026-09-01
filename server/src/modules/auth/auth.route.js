import express from 'express';
import { loginLimiter } from '#shared/middlewares/rate-limit.middleware';
import {
  loginController,
  refreshSessionController,
} from './auth.controller.js';

const router = express.Router();

router.post('/login', loginLimiter, loginController);
router.post('/refresh', refreshSessionController);

export default router;
