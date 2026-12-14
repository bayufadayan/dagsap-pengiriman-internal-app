import multer from 'multer';

import {
  BA_TEMPLATE_MIME_TYPE,
  MAX_MANUAL_FILE_SIZE,
} from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, callback) => {
    if (
      file.mimetype !== BA_TEMPLATE_MIME_TYPE ||
      !file.originalname.toLowerCase().endsWith('.docx')
    ) {
      return callback(new AppError('Template harus berupa file DOCX', 400), false);
    }
    return callback(null, true);
  },
  limits: { fileSize: MAX_MANUAL_FILE_SIZE, files: 1 },
});

export const uploadBaTypeTemplateMiddleware = (req, res, next) => {
  upload.single('file')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Ukuran template maksimal 10 MB', 413));
      }
      if (['LIMIT_FILE_COUNT', 'LIMIT_UNEXPECTED_FILE'].includes(error.code)) {
        return next(new AppError('Upload satu template menggunakan field file', 400));
      }
      return next(new AppError('Form upload template tidak valid', 400));
    }
    return next(error);
  });
};
