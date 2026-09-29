import express from 'express';

import { authenticate } from '#shared/middlewares/auth.middleware';

import {
  deleteImagesController,
  uploadImagesController,
} from './upload.controller.js';
import { uploadImagesMiddleware } from './upload.middleware.js';

const router = express.Router();

router.use(authenticate);
router.post('/', uploadImagesMiddleware, uploadImagesController);
router.delete('/', deleteImagesController);

export default router;
