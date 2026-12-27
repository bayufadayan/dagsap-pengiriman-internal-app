import multer from 'multer';

import { MAX_MANUAL_FILE_SIZE } from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MANUAL_FILE_SIZE + 1, files: 1, fields: 0 },
}).single('file');

export const uploadBarAttachmentMiddleware = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE')
        return next(new AppError('Ukuran setiap lampiran maksimal 10 MB', 413));
      return next(new AppError('Upload satu lampiran menggunakan field file', 400));
    }
    return next(error);
  });
};
