import { Router } from 'express';

import { getPublicTrackingByCode } from '#controllers/public-tracking.controller';

const router = Router();

router.get('/tracking/:shipmentCode', getPublicTrackingByCode);

export default router;
