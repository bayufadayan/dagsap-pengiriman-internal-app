import express from 'express';
import { getAvailableDrivers } from '#controllers/driver.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/available', authorize('ADMIN'), getAvailableDrivers);

export default router;
