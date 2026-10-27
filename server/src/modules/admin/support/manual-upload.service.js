import { randomUUID } from 'node:crypto';

import sequelize from '#config/db.config';
import db from '#database/models/index';
import { MAX_MANUAL_FILE_SIZE } from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

import { recordAdminAction } from '../admin-audit.service.js';

export const uploadAdminFile = async (actor, payload, file) => {
  if (!file) throw new AppError('Pilih satu file untuk diupload', 400);
  if (file.buffer.length > MAX_MANUAL_FILE_SIZE)
    throw new AppError('Ukuran file maksimal 10 MB', 413);
  if (
    !process.env.SDEE_UPLOAD_URL ||
    !process.env.SDEE_VIEW_URL ||
    !process.env.SDEE_VIEW_TOKEN
  )
    throw new AppError('Konfigurasi server upload belum lengkap', 500);

  const buffer = file.buffer;
  let extension = 'bin';
  let mimeType = 'application/octet-stream';
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    extension = 'png';
    mimeType = 'image/png';
  } else if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    extension = 'jpg';
    mimeType = 'image/jpeg';
  } else if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    extension = 'webp';
    mimeType = 'image/webp';
  } else if (['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) {
    extension = 'gif';
    mimeType = 'image/gif';
  }

  const fileName = `manual-${randomUUID()}.${extension}`;
  const formData = new FormData();
  formData.append('file', new Blob([buffer], { type: mimeType }), fileName);
  let response;
  try {
    response = await fetch(process.env.SDEE_UPLOAD_URL, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AppError('Gagal menghubungi server penyimpanan. Coba lagi.', 502);
  }
  const result = await response.json().catch(() => null);
  const storedFile = result?.data?.file;
  if (!response.ok || result?.status !== 'success' || typeof storedFile !== 'string')
    throw new AppError('Server penyimpanan menolak upload manual', 502);
  if (
    storedFile.length > 255 ||
    !/^[a-zA-Z0-9_-]+\.(bin|jpg|png|webp|gif)$/.test(storedFile) ||
    !storedFile.endsWith(`.${extension}`)
  )
    throw new AppError('Nama file dari server penyimpanan tidak valid', 502);

  const viewUrl = `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodeURIComponent(storedFile)}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`;
  return sequelize.transaction(async (transaction) => {
    const image = await db.ImageManagement.create(
      {
        source_type: 'manual',
        source_row_id: null,
        uploaded_by_id: actor.id,
        image_url: viewUrl,
        file_name: storedFile,
        external_full_path:
          typeof result.data.fullPath === 'string' ? result.data.fullPath : null,
        mime_type: mimeType,
        file_size: buffer.length,
        deleted_at: null,
      },
      { transaction }
    );
    await recordAdminAction({
      actorUserId: actor.id,
      action: 'admin.file.upload',
      entityType: 'image_management',
      entityId: image.id,
      afterData: { id: image.id, file_name: storedFile, source_type: 'manual' },
      reason: payload.reason ?? 'Upload file manual melalui panel Super Admin',
      transaction,
    });
    return {
      image_management_id: image.id,
      source_type: 'manual',
      source_row_id: null,
      image_url: viewUrl,
      file_name: storedFile,
      mime_type: mimeType,
      file_size: buffer.length,
    };
  });
};
