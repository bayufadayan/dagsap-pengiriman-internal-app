import express from 'express';
import { getMyProfile, updateMyProfile } from '#controllers/user.controller';
import { authenticate } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/me', getMyProfile);
router.patch('/me', updateMyProfile);

export default router;
