import express from 'express';
import { searchLocations } from '#controllers/location.controller';
import { authenticate, authorize } from '#middlewares/auth.middleware';

const router = express.Router();

router.use(authenticate);

router.get('/search', authorize('ADMIN', 'USER'), searchLocations);

export default router;
