import express from 'express';

import { ROLE } from '#shared/constants/enum.constants';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';

import { getManageBoxesController } from './box.controller.js';

const router = express.Router();

router.get('/manage', authenticate, authorize([ROLE.PIC]), getManageBoxesController);

export default router;
