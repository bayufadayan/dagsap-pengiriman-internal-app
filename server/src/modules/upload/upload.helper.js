import { randomUUID } from 'node:crypto';

import { IMAGE_MIME_EXTENSION } from './upload.constant.js';

const sanitizeFileName = (value) => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '');
};

export const generateUniqueFileName = (file) => {
  const originalNameWithoutExtension = file.originalname.replace(
    /\.[^/.]+$/,
    ''
  );

  const safeFileName =
    sanitizeFileName(originalNameWithoutExtension) || 'image';

  const uniqueId = randomUUID().replaceAll('-', '').slice(0, 12);
  const extension = IMAGE_MIME_EXTENSION[file.mimetype];

  return `${safeFileName}-${uniqueId}${extension}`;
};
