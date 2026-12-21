import { randomUUID } from 'node:crypto';

import sequelize from '#config/db.config';
import * as images from '#modules/image-management/image-management.repository';
import { FILE_SOURCE_TYPE, MAX_MANUAL_FILE_SIZE } from '#modules/upload/upload.constant';
import { deleteImageFromSdee } from '#modules/upload/upload.service';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-record.repository.js';

const sourceType = FILE_SOURCE_TYPE.BAR_SECTION_ATTACHMENT;
const mimeTypes = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

export const validateBarAttachment = (file) => {
  if (!file?.buffer?.length || typeof file.originalname !== 'string')
    throw new AppError('Pilih dokumen pendukung', 400);
  if (file.buffer.length > MAX_MANUAL_FILE_SIZE)
    throw new AppError('Ukuran setiap lampiran maksimal 10 MB', 413);
  const name = Array.from(file.originalname.replaceAll('\\', '/').split('/').pop())
    .filter((character) => character.codePointAt(0) >= 32 && character.codePointAt(0) !== 127)
    .join('').trim();
  const extension = name.split('.').pop().toLowerCase();
  const buffer = file.buffer;
  const zip = buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const ole = buffer.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  const valid = {
    jpg: buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    jpeg: buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff,
    pdf: buffer.toString('ascii', 0, 5) === '%PDF-',
    doc: ole,
    xls: ole,
    docx: zip && buffer.includes(Buffer.from('word/document.xml')),
    xlsx: zip && buffer.includes(Buffer.from('xl/workbook.xml')),
  };
  if (!name.includes('.') || !Object.hasOwn(mimeTypes, extension) || !valid[extension] || name.length > 255)
    throw new AppError('Lampiran harus berupa PDF, JPG, Word, atau Excel yang valid', 400);
  return { name, extension, mimeType: mimeTypes[extension] };
};

const requireDraftSection = async (userId, recordId, sectionId, transaction) => {
  const record = await repository.findRecord(recordId, transaction);
  if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
  const roles = await repository.findUserRoles(userId, transaction);
  if (record.auditor_id !== userId || !roles.some((item) => item.role.code === 'auditor'))
    throw new AppError('Akses auditor ditolak', 403);
  if (record.status !== 'DRAFT') throw new AppError('Lampiran laporan sudah dikunci', 409);
  const sections = await repository.findRecordSections(recordId, transaction);
  if (!sections.some((section) => String(section.id) === String(sectionId)))
    throw new AppError('Section tidak termasuk laporan', 404);
};

export const uploadBarAttachment = async (userId, recordId, sectionId, file) => {
  const { name, extension, mimeType } = validateBarAttachment(file);
  if (!process.env.SDEE_UPLOAD_URL || !process.env.SDEE_VIEW_URL || !process.env.SDEE_VIEW_TOKEN ||
    !process.env.SDEE_DELETE_URL)
    throw new AppError('Konfigurasi penyimpanan lampiran belum lengkap', 500);
  await sequelize.transaction((transaction) => requireDraftSection(userId, recordId, sectionId, transaction));
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: mimeType }), `bar-section-${randomUUID()}.${extension}`);
  let response;
  try {
    response = await fetch(process.env.SDEE_UPLOAD_URL, {
      method: 'POST', body: form, signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AppError('Gagal menghubungi server penyimpanan', 502);
  }
  const result = await response.json().catch(() => null);
  const storedName = result?.data?.file;
  if (!response.ok || result?.status !== 'success' || typeof storedName !== 'string' ||
    storedName.length > 255 || !/^[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(storedName) ||
    !storedName.toLowerCase().endsWith(`.${extension}`))
    throw new AppError('Server penyimpanan menolak lampiran', 502);
  try {
    return await sequelize.transaction(async (transaction) => {
      await requireDraftSection(userId, recordId, sectionId, transaction);
      const image = await images.createImage({
        source_type: sourceType,
        source_row_id: String(sectionId),
        uploaded_by_id: userId,
        original_file_name: name,
        file_name: storedName,
        image_url: `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodeURIComponent(storedName)}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`,
        external_full_path: typeof result.data.fullPath === 'string' ? result.data.fullPath : null,
        mime_type: mimeType,
        file_size: file.buffer.length,
        deleted_at: null,
      }, transaction);
      return { id: image.id, file_name: name, mime_type: mimeType, file_size: file.buffer.length };
    });
  } catch (error) {
    await deleteImageFromSdee({ file_name: storedName }).catch(() => {});
    throw error;
  }
};

export const deleteBarAttachment = (userId, recordId, sectionId, attachmentId) =>
  sequelize.transaction(async (transaction) => {
    await requireDraftSection(userId, recordId, sectionId, transaction);
    const image = await images.findActiveImageBySource(attachmentId, sourceType, sectionId, transaction);
    if (!image) throw new AppError('Lampiran tidak ditemukan', 404);
    await deleteImageFromSdee(image);
    await image.update({ deleted_at: new Date() }, { transaction });
  });

export const downloadBarAttachment = async (sectionId, attachmentId) => {
  const image = await images.findActiveImageBySource(attachmentId, sourceType, sectionId);
  if (!image) throw new AppError('Lampiran tidak ditemukan', 404);
  if (!process.env.SDEE_VIEW_URL || !process.env.SDEE_VIEW_TOKEN)
    throw new AppError('Konfigurasi penyimpanan lampiran belum lengkap', 500);
  const url = `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodeURIComponent(image.file_name)}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(60_000), redirect: 'error' });
  } catch {
    throw new AppError('Gagal menghubungi server penyimpanan', 502);
  }
  if (!response.ok) throw new AppError('Lampiran gagal diambil dari penyimpanan', 502);
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    fileName: image.original_file_name ?? image.file_name,
    mimeType: image.mime_type ?? 'application/octet-stream',
  };
};
