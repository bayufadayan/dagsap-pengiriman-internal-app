import multer from 'multer';

import { MAX_MANUAL_FILE_SIZE } from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_MANUAL_FILE_SIZE + 1,
    files: 1,
    fields: 1,
    fieldSize: 4096,
  },
}).single('file');

export const uploadManualFileMiddleware = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE')
        return next(new AppError('Ukuran file maksimal 10 MB', 413));
      if (['LIMIT_FILE_COUNT', 'LIMIT_UNEXPECTED_FILE'].includes(error.code))
        return next(new AppError('Upload satu file menggunakan field file', 400));
      return next(new AppError('Form upload manual tidak valid', 400));
    }
    return next(error);
  });
};
