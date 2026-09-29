import express from 'express';
import multer from 'multer';

import { AppError } from '#shared/errors/app.error';
import { authenticate } from '#shared/middlewares/auth.middleware';

import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILES,
  MAX_IMAGE_SIZE,
} from './upload.constant.js';
import {
  deleteImagesController,
  uploadImagesController,
} from './upload.controller.js';

const router = express.Router();
const storage = multer.memoryStorage();

const fileFilter = (req, file, callback) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return callback(
      new AppError('File harus berupa gambar JPG, PNG, atau WEBP', 400),
      false
    );
  }

  return callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: MAX_IMAGE_FILES,
  },
});

const uploadImagesMiddleware = (req, res, next) => {
  upload.any()(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Ukuran setiap gambar maksimal 5 MB', 400));
      }

      if (error.code === 'LIMIT_FILE_COUNT') {
        return next(new AppError('Maksimal upload 10 gambar sekaligus', 400));
      }

      return next(new AppError(error.message, 400));
    }

    return next(error);
  });
};

router.use(authenticate);
router.post('/', uploadImagesMiddleware, uploadImagesController);
router.delete('/', deleteImagesController);

export default router;
