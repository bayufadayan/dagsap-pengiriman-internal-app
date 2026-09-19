import fs from 'fs/promises';
import path from 'path';

import { AppError } from '#errors/app.error';

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const MIME_EXTENSION_MAP = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const SDEE_UPLOAD_URL = 'https://sdee.deeportalz.web.id/api/upload-spid';
const SDEE_VIEW_URL = 'https://sdee.deeportalz.web.id/api/view-spid';
const SDEE_VIEW_TOKEN = 'rahasia123';

const sanitizeFileName = (value) => {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');
};

export const uploadImagesService = async (files) => {
  if (!files || files.length === 0) {
    throw new AppError('Minimal upload satu gambar', 400);
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const result = {};

  for (const file of files) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      throw new AppError('File harus berupa gambar JPG, PNG, atau WEBP', 400);
    }

    const originalFieldName = file.fieldname;
    const safeFieldName = sanitizeFileName(originalFieldName);

    if (!safeFieldName) {
      throw new AppError(`Nama field "${originalFieldName}" tidak valid`, 400);
    }

    if (result[originalFieldName]) {
      throw new AppError(`Field "${originalFieldName}" tidak boleh duplikat`, 400);
    }

    const extension = MIME_EXTENSION_MAP[file.mimetype];

    if (!extension) {
      throw new AppError('Format gambar tidak didukung', 400);
    }

    const fileName = `${safeFieldName}${extension}`;
    const filePath = path.join(uploadDir, fileName);

    await fs.writeFile(filePath, file.buffer);

    const imageUrl = `${process.env.APP_URL}/uploads/${fileName}`;

    result[originalFieldName] = imageUrl;
  }

  return result;
};

export const uploadImagesViaSdeeApiService = async (files) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError('Minimal upload satu gambar', 400);
  }

  const result = {};

  for (const file of files) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      throw new AppError(
        `File "${file.originalname}" harus berupa gambar JPG, PNG, atau WEBP`,
        400
      );
    }

    const originalFieldName = file.fieldname;
    const safeFieldName = sanitizeFileName(originalFieldName);

    if (!safeFieldName) {
      throw new AppError(`Nama field "${originalFieldName}" tidak valid`, 400);
    }

    if (result[originalFieldName]) {
      throw new AppError(`Field "${originalFieldName}" tidak boleh duplikat`, 400);
    }

    const extension = MIME_EXTENSION_MAP[file.mimetype];

    if (!extension) {
      throw new AppError('Format gambar tidak didukung', 400);
    }

    const renamedFileName = `${safeFieldName}${extension}`;

    const formData = new FormData();

    const imageBlob = new Blob([file.buffer], {
      type: file.mimetype,
    });

    formData.append('file', imageBlob, renamedFileName);

    let response;

    try {
      response = await fetch(SDEE_UPLOAD_URL, {
        method: 'POST',
        body: formData,
      });
    } catch (error) {
      console.error('SDEE upload error:', error);

      throw new AppError(`Gagal menghubungi server upload untuk field "${originalFieldName}"`, 502);
    }

    const responseData = await response.json().catch(() => null);

    if (!response.ok || responseData?.status !== 'success' || !responseData?.data?.file) {
      throw new AppError(
        responseData?.message || `Gagal mengupload gambar pada field "${originalFieldName}"`,
        502
      );
    }

    const uploadedFileName = responseData.data.file;

    const imageUrl =
      `${SDEE_VIEW_URL}/${encodeURIComponent(uploadedFileName)}` +
      `?token=${encodeURIComponent(SDEE_VIEW_TOKEN)}`;

    result[originalFieldName] = imageUrl;
  }

  return result;
};
