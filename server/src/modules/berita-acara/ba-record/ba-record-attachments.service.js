import { randomInt } from 'node:crypto';

import logger from '#config/logger.config';
import { IMAGE_MIME_EXTENSION, MAX_IMAGE_SIZE } from '#modules/upload/upload.constant';
import { deleteImageFromSdee, uploadImageToSdee } from '#modules/upload/upload.service';
import { AppError } from '#shared/errors/app.error';

const MAX_ATTACHMENT_PAGES = 100;
const MAX_ATTACHMENT_BYTES = 50 * 1024 * 1024;

export const validateBaAttachmentPages = (files) => {
  if (!Array.isArray(files) || files.length > MAX_ATTACHMENT_PAGES) {
    throw new AppError('Maksimal 100 halaman lampiran', 400);
  }
  let total = 0;
  for (const file of files) {
    if (!file.buffer || file.buffer.length > MAX_IMAGE_SIZE) {
      throw new AppError('Ukuran setiap gambar maksimal 5 MB', 413);
    }
    const bytes = file.buffer;
    const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isJpeg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const isWebp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP';
    if (!((file.mimetype === 'image/png' && isPng) ||
      (['image/jpeg', 'image/jpg'].includes(file.mimetype) && isJpeg) ||
      (file.mimetype === 'image/webp' && isWebp))) {
      throw new AppError('Lampiran harus berupa gambar JPG, PNG, atau WEBP yang valid', 400);
    }
    total += bytes.length;
  }
  if (total > MAX_ATTACHMENT_BYTES) throw new AppError('Total lampiran maksimal 50 MB', 413);
};

export const deleteBaAttachmentPages = async (pages) => {
  const results = await Promise.allSettled(pages.map((page) => deleteImageFromSdee(page)));
  for (let index = 0; index < results.length; index += 1) {
    if (results[index].status === 'rejected') {
      logger.error({ file_name: pages[index].file_name }, 'Gagal membersihkan lampiran BA di SDEE');
    }
  }
};

export const uploadBaAttachmentPages = async (files, baNumber) => {
  validateBaAttachmentPages(files);
  if (!/^\d{7}$/.test(baNumber)) throw new AppError('Nomor BA tidak valid', 400);
  const uploaded = [];
  try {
    for (let index = 0; index < files.length; index += 4) {
      const results = await Promise.allSettled(files.slice(index, index + 4).map((file, offset) => {
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const code = Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('');
        const sequence = String(index + offset + 1).padStart(3, '0');
        const name = `ba-${baNumber}-lampiran-${sequence}-${code}${IMAGE_MIME_EXTENSION[file.mimetype]}`;
        return uploadImageToSdee(file, name);
      }));
      for (const result of results) {
        if (result.status === 'fulfilled') uploaded.push(result.value);
      }
      const failure = results.find((result) => result.status === 'rejected');
      if (failure) throw failure.reason;
    }
    return uploaded;
  } catch (error) {
    await deleteBaAttachmentPages(uploaded);
    throw error;
  }
};
