import multer from 'multer';

import { AppError } from '#shared/errors/app.error';

import { findBaUserRoleByUserIdAndRole } from '../ba-user-role/ba-user-role.repository.js';

const storage = {
  _handleFile(req, file, callback) {
    const chunks = [];
    let finished = false;
    const finish = (error, result) => {
      if (finished) return;
      finished = true;
      callback(error, result);
    };
    file.stream.on('data', (chunk) => {
      if (finished) return;
      req.baAttachmentBytes = (req.baAttachmentBytes ?? 0) + chunk.length;
      if (req.baAttachmentBytes > 50 * 1024 * 1024) {
        chunks.length = 0;
        finish(new AppError('Total lampiran maksimal 50 MB', 413));
        return;
      }
      chunks.push(chunk);
    });
    file.stream.on('error', (error) => finish(error));
    file.stream.on('end', () => {
      if (finished) return;
      const buffer = Buffer.concat(chunks);
      finish(null, { buffer, size: buffer.length });
    });
  },
  _removeFile(req, file, callback) {
    delete file.buffer;
    callback(null);
  },
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 100, fields: 1, fieldSize: 1024 * 1024 },
});

export const uploadBaRecordAttachments = async (req, res, next) => {
  if (!req.is('multipart/form-data')) return next();
  try {
    const role = await findBaUserRoleByUserIdAndRole(req.user.id, 'creator');
    if (!role) return next(new AppError('Akses Berita Acara ditolak', 403));
    upload.array('attachments', 100)(req, res, (error) => {
      if (error instanceof multer.MulterError) {
        return next(new AppError('Batas atau format upload lampiran tidak valid', 400));
      }
      if (error) return next(error);
      if (typeof req.body.record !== 'string' || Object.keys(req.body).length !== 1) {
        return next(new AppError('Data pengajuan BA tidak valid', 400));
      }
      try {
        req.body = JSON.parse(req.body.record);
      } catch {
        return next(new AppError('Data pengajuan BA tidak valid', 400));
      }
      return next();
    });
  } catch (error) {
    return next(error);
  }
};
