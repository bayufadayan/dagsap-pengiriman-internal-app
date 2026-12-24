import { randomUUID } from 'node:crypto';

import sequelize from '#config/db.config';
import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import {
  BA_TEMPLATE_MIME_TYPE,
  FILE_SOURCE_TYPE,
  MAX_MANUAL_FILE_SIZE,
} from '#modules/upload/upload.constant';
import { deleteImageFromSdee } from '#modules/upload/upload.service';
import { AppError } from '#shared/errors/app.error';

import { auditBaAdminAction, requireItem, toPlain } from '../ba-admin.helper.js';
import * as repository from './ba-type.repository.js';

export const listBaTypes = () => repository.findAllBaTypes();

export const downloadBaTypeTemplate = async (id) => {
  const item = requireItem(await repository.findBaTypeById(id), 'Type BA');
  if (!item.is_document_template || !item.template_path) {
    throw new AppError('Template Word untuk Type BA tidak ditemukan', 404);
  }

  const images = await imageManagementRepository.listActiveImagesBySource(
    FILE_SOURCE_TYPE.BA_TEMPLATE,
    item.id
  );
  const image = images.find((candidate) => candidate.file_name === item.template_path);
  if (!image) throw new AppError('Template Word tidak ditemukan', 404);
  if (!process.env.SDEE_VIEW_URL || !process.env.SDEE_VIEW_TOKEN) {
    throw new AppError('Konfigurasi penyimpanan template belum lengkap', 500);
  }

  const url = `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodeURIComponent(image.file_name)}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`;
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(60_000), redirect: 'error' });
  } catch {
    throw new AppError('Gagal menghubungi server penyimpanan template', 502);
  }
  if (!response.ok) throw new AppError('Template Word gagal diambil dari penyimpanan', 502);

  let buffer;
  try {
    buffer = Buffer.from(await response.arrayBuffer());
  } catch {
    throw new AppError('Template Word gagal diambil dari penyimpanan', 502);
  }
  if (
    buffer.length === 0 ||
    buffer.length > MAX_MANUAL_FILE_SIZE ||
    buffer.subarray(0, 2).toString() !== 'PK'
  ) {
    throw new AppError('File template Word tidak valid', 502);
  }

  return { buffer, fileName: image.file_name, mimeType: BA_TEMPLATE_MIME_TYPE };
};

export const getBaType = async (id) => {
  return requireItem(await repository.findBaTypeById(id), 'Type BA');
};

export const createBaType = (actor, data) =>
  sequelize.transaction(async (transaction) => {
    const image = data.is_document_template
      ? await imageManagementRepository.findAvailableImageForAttachment(
          data.image_management_id, FILE_SOURCE_TYPE.BA_TEMPLATE, actor.id, transaction
        )
      : null;
    if (data.is_document_template && !image)
      throw new AppError('File template tidak ditemukan atau sudah digunakan', 400);

    const item = await repository.createBaType(
      {
        code: data.code,
        name: data.name,
        number_prefix: data.number_prefix,
        fields: data.fields,
        is_document_template: data.is_document_template,
        template_path: image?.file_name ?? null,
        ...(data.status !== undefined && { status: data.status }),
      },
      transaction
    );
    if (image) {
      const attachedCount = await imageManagementRepository.attachImageToSource({
        imageId: image.id,
        sourceType: FILE_SOURCE_TYPE.BA_TEMPLATE,
        sourceRowId: item.id,
        userId: actor.id,
        transaction,
      });
      if (attachedCount !== 1) throw new AppError('File template tidak lagi tersedia', 409);
    }
    await auditBaAdminAction(actor, 'type.create', 'ba_type', item, null, transaction, {
      id: item.id,
      code: item.code,
      name: item.name,
      number_prefix: item.number_prefix,
      template_file_name: image?.file_name ?? null,
      fields: item.fields,
      status: item.status,
    });
    return item;
  });

export const uploadBaTypeTemplate = async (actor, file) => {
  if (!file) throw new AppError('Pilih file template DOCX untuk diupload', 400);
  if (file.buffer.length > MAX_MANUAL_FILE_SIZE) {
    throw new AppError('Ukuran template maksimal 10 MB', 413);
  }
  if (
    file.mimetype !== BA_TEMPLATE_MIME_TYPE ||
    !file.originalname.toLowerCase().endsWith('.docx') ||
    file.buffer.subarray(0, 2).toString() !== 'PK'
  ) {
    throw new AppError('Template harus berupa file DOCX yang valid', 400);
  }
  if (
    !process.env.SDEE_UPLOAD_URL ||
    !process.env.SDEE_VIEW_URL ||
    !process.env.SDEE_VIEW_TOKEN
  ) {
    throw new AppError('Konfigurasi server upload belum lengkap', 500);
  }

  const fileName = `ba-template-${randomUUID()}.docx`;
  const formData = new FormData();
  formData.append(
    'file',
    new Blob([file.buffer], { type: BA_TEMPLATE_MIME_TYPE }),
    fileName
  );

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
  if (!response.ok || result?.status !== 'success' || typeof storedFile !== 'string') {
    throw new AppError('Server penyimpanan menolak upload template', 502);
  }
  if (storedFile.length > 255 || !/^[a-zA-Z0-9_-]+\.docx$/.test(storedFile)) {
    throw new AppError('Nama file dari server penyimpanan tidak valid', 502);
  }

  const imageUrl = `${process.env.SDEE_VIEW_URL.replace(/\/+$/, '')}/${encodeURIComponent(storedFile)}?token=${encodeURIComponent(process.env.SDEE_VIEW_TOKEN)}`;
  if (imageUrl.length > 500)
    throw new AppError('URL template melebihi batas penyimpanan', 502);
  const uploadedFileSize = Number(result.data.size);
  // SDEE cannot join the database transaction; a failed DB write may leave an orphaned file.
  const image = await sequelize.transaction(async (transaction) => {
    const savedImage = await imageManagementRepository.createImage(
      {
        source_type: FILE_SOURCE_TYPE.BA_TEMPLATE,
        source_row_id: null,
        uploaded_by_id: actor.id,
        image_url: imageUrl,
        file_name: storedFile,
        external_full_path:
          typeof result.data.fullPath === 'string' ? result.data.fullPath : null,
        mime_type: BA_TEMPLATE_MIME_TYPE,
        file_size: Number.isFinite(uploadedFileSize) ? uploadedFileSize : file.size,
        deleted_at: null,
      },
      transaction
    );
    await auditBaAdminAction(
      actor,
      'type_template.upload',
      'image_management',
      savedImage,
      null,
      transaction,
      {
        id: savedImage.id,
        file_name: savedImage.file_name,
        source_type: FILE_SOURCE_TYPE.BA_TEMPLATE,
      }
    );
    return savedImage;
  });

  return {
    image_management_id: image.id,
    image_url: image.image_url,
    file_name: image.file_name,
    mime_type: image.mime_type,
    file_size: image.file_size,
  };
};

export const patchBaType = async (actor, id, data) => {
  const { item, oldImages } = await sequelize.transaction(async (transaction) => {
    const item = requireItem(await repository.findBaTypeById(id, transaction), 'Type BA');
    const before = toPlain(item);
    delete before.template_url;
    const updates = { ...data };
    delete updates.image_management_id;
    let templateFileName;
    const useDocument = data.is_document_template ?? item.is_document_template;

    if (!useDocument && data.image_management_id)
      throw new AppError('Aktifkan mode dokumen untuk memakai template Word', 400);
    if (data.image_management_id) {
      const image = await imageManagementRepository.findAvailableImageForAttachment(
        data.image_management_id,
        FILE_SOURCE_TYPE.BA_TEMPLATE,
        actor.id,
        transaction
      );
      if (!image)
        throw new AppError('File template tidak ditemukan atau sudah digunakan', 400);
      templateFileName = image.file_name;
      updates.template_path = image.file_name;
      await repository.updateBaType(item, updates, transaction);
      const attachedCount = await imageManagementRepository.attachImageToSource({
        imageId: image.id,
        sourceType: FILE_SOURCE_TYPE.BA_TEMPLATE,
        sourceRowId: item.id,
        userId: actor.id,
        transaction,
      });
      if (attachedCount !== 1) {
        throw new AppError('File template tidak lagi tersedia', 409);
      }
    } else {
      if (!useDocument) updates.template_path = null;
      if (useDocument && !item.template_path)
        throw new AppError('Template Word wajib diisi saat mode dokumen aktif', 400);
      await repository.updateBaType(item, updates, transaction);
    }

    const after = toPlain(item);
    delete after.template_url;
    if (templateFileName) after.template_file_name = templateFileName;
    await auditBaAdminAction(
      actor,
      'type.update',
      'ba_type',
      item,
      before,
      transaction,
      after
    );
    const images = await imageManagementRepository.findActiveImagesBySource(
      FILE_SOURCE_TYPE.BA_TEMPLATE, item.id, transaction
    );
    return { item, oldImages: images.filter((image) => image.file_name !== item.template_path) };
  });

  let cleanupWarning = false;
  for (const image of oldImages) {
    try {
      if (await repository.isTemplatePathUsed(image.file_name)) continue;
      await deleteImageFromSdee(image);
      await imageManagementRepository.markImagesAsDeleted([image.id], new Date());
    } catch {
      cleanupWarning = true;
    }
  }
  return {
    ...toPlain(item),
    ...(cleanupWarning && { cleanup_warning: 'Type tersimpan. File lama belum berhasil dihapus dari SDEE; simpan ulang untuk mencoba lagi.' }),
  };
};
