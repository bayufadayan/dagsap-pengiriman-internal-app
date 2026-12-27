import { randomUUID } from 'node:crypto';

import * as imageManagementRepository from '#modules/image-management/image-management.repository';
import { AppError } from '#shared/errors/app.error';

import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_SOURCE_TYPES,
  FILE_SOURCE_TYPE,
  IMAGE_MIME_EXTENSION,
  IMAGE_SOURCE_TYPE,
  MAX_DELETE_IMAGES,
} from './upload.constant.js';

export const uploadImageToSdee = async (file, requestedFileName) => {
  if (!process.env.SDEE_UPLOAD_URL || !process.env.SDEE_VIEW_URL || !process.env.SDEE_VIEW_TOKEN) {
    throw new AppError('Konfigurasi server upload belum lengkap', 500);
  }
  const originalNameWithoutExtension = file.originalname.replace(/\.[^/.]+$/, '');
  const sanitizedFileName = originalNameWithoutExtension
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '');
  const safeFileName = sanitizedFileName || 'image';
  const uniqueId = randomUUID().replaceAll('-', '').slice(0, 12);
  if (requestedFileName && !/^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(requestedFileName)) {
    throw new AppError('Nama file upload tidak valid', 400);
  }
  const fileName = requestedFileName ?? `${safeFileName}-${uniqueId}${IMAGE_MIME_EXTENSION[file.mimetype]}`;
  const imageBlob = new Blob([file.buffer], { type: file.mimetype });
  const formData = new FormData();
  formData.append('file', imageBlob, fileName);

  let response;

  try {
    response = await fetch(process.env.SDEE_UPLOAD_URL, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AppError(
      `Gagal menghubungi server upload untuk file "${file.originalname}"`,
      502
    );
  }

  const responseData = await response.json().catch(() => null);

  if (!response.ok || responseData?.status !== 'success' || !responseData?.data?.file) {
    throw new AppError(
      responseData?.message || `Gagal mengupload file "${file.originalname}"`,
      502
    );
  }

  const uploadedFile = responseData.data;
  const uploadedFileSize = Number(uploadedFile.size);
  const encodedFileName = encodeURIComponent(uploadedFile.file);
  const encodedToken = encodeURIComponent(process.env.SDEE_VIEW_TOKEN);

  return {
    field_name: file.fieldname,
    image_url: `${process.env.SDEE_VIEW_URL}/${encodedFileName}?token=${encodedToken}`,
    file_name: uploadedFile.file,
    external_full_path: uploadedFile.fullPath || null,
    mime_type: uploadedFile.mimeType || file.mimetype,
    file_size: Number.isFinite(uploadedFileSize) ? uploadedFileSize : file.size,
  };
};

export const uploadImagesService = async ({ files, sourceType, uploadedById, transaction }) => {
  if (!Array.isArray(files) || files.length === 0) {
    throw new AppError('Minimal upload satu gambar', 400);
  }

  if (
    !ALLOWED_IMAGE_SOURCE_TYPES.includes(sourceType) &&
    sourceType !== IMAGE_SOURCE_TYPE.USER_SIGNATURE
  ) {
    throw new AppError('Source type upload tidak valid', 400);
  }

  if (
    !process.env.SDEE_UPLOAD_URL ||
    !process.env.SDEE_VIEW_URL ||
    !process.env.SDEE_VIEW_TOKEN
  ) {
    throw new AppError('Konfigurasi server upload belum lengkap', 500);
  }

  const fieldNames = [];

  for (const file of files) {
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      throw new AppError(
        `File "${file.originalname}" harus berupa gambar JPG, PNG, atau WEBP`,
        400
      );
    }

    if (fieldNames.includes(file.fieldname)) {
      throw new AppError(`Field "${file.fieldname}" tidak boleh duplikat`, 400);
    }

    fieldNames.push(file.fieldname);
  }

  const uploadTasks = files.map((file) => uploadImageToSdee(file));
  const uploadedImages = await Promise.all(uploadTasks);
  const imageRows = uploadedImages.map((image) => ({
    source_type: sourceType,
    source_row_id: null,
    uploaded_by_id: uploadedById,
    image_url: image.image_url,
    file_name: image.file_name,
    external_full_path: image.external_full_path,
    mime_type: image.mime_type,
    file_size: image.file_size,
    deleted_at: null,
  }));

  const savedImages = await imageManagementRepository.bulkCreateImages(imageRows, transaction);

  const result = {};

  for (let index = 0; index < savedImages.length; index++) {
    const savedImage = savedImages[index];
    const uploadedImage = uploadedImages[index];

    result[uploadedImage.field_name] = {
      image_management_id: savedImage.id,
      image_url: savedImage.image_url,
      file_name: savedImage.file_name,
      mime_type: savedImage.mime_type,
      file_size: savedImage.file_size,
    };
  }

  return result;
};

export const deleteImageFromSdee = async (image) => {
  if (!process.env.SDEE_DELETE_URL) {
    throw new AppError('Konfigurasi server penghapusan file belum lengkap', 500);
  }
  const deleteUrl = `${process.env.SDEE_DELETE_URL.replace(/\/+$/, '')}/${encodeURIComponent(image.file_name)}`;

  let response;

  try {
    response = await fetch(deleteUrl, {
      method: 'DELETE',
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AppError(
      `Gagal menghubungi server untuk menghapus "${image.file_name}"`,
      502
    );
  }

  const responseData = await response.json().catch(() => null);

  if (response.status === 404) return;
  if (!response.ok || responseData?.status === 'error') {
    throw new AppError(
      responseData?.message || `Gagal menghapus file "${image.file_name}"`,
      502
    );
  }
};

export const deleteImagesService = async ({ imageIds, userId }) => {
  if (!Array.isArray(imageIds) || imageIds.length === 0) {
    throw new AppError('Minimal pilih satu gambar untuk dihapus', 400);
  }

  if (imageIds.length > MAX_DELETE_IMAGES) {
    throw new AppError(`Maksimal menghapus ${MAX_DELETE_IMAGES} gambar sekaligus`, 400);
  }

  const uniqueImageIds = [];

  for (const imageId of imageIds) {
    if (!Number.isInteger(imageId) || imageId <= 0) {
      throw new AppError('ID gambar tidak valid', 400);
    }

    if (!uniqueImageIds.includes(imageId)) {
      uniqueImageIds.push(imageId);
    }
  }

  if (!process.env.SDEE_DELETE_URL) {
    throw new AppError('Konfigurasi server penghapusan gambar belum lengkap', 500);
  }

  const images = await imageManagementRepository.findActiveImagesByIdsAndUserId(
    uniqueImageIds,
    userId
  );

  if (images.some((image) => image.source_type === IMAGE_SOURCE_TYPE.USER_SIGNATURE)) {
    throw new AppError('Tanda tangan profil tidak dapat dihapus melalui upload gambar', 409);
  }
  if (images.some((image) => image.source_type === FILE_SOURCE_TYPE.BA_TEMPLATE)) {
    throw new AppError('Template BA dikelola melalui pengaturan Type BA', 409);
  }
  if (images.some((image) => image.source_type === FILE_SOURCE_TYPE.BAR_SECTION_ATTACHMENT)) {
    throw new AppError('Lampiran BAR dikelola melalui laporan audit', 409);
  }
  if (images.some((image) => image.source_type === IMAGE_SOURCE_TYPE.BA_ATTACHMENT)) {
    throw new AppError('Lampiran BA tidak dapat dihapus melalui upload gambar', 409);
  }

  if (images.length === 0) {
    throw new AppError('Gambar tidak ditemukan atau sudah dihapus', 404);
  }

  const deleteTasks = images.map(async (image) => {
    try {
      await deleteImageFromSdee(image);

      return {
        success: true,
        image,
      };
    } catch (error) {
      return {
        success: false,
        image,
        message: error.message,
      };
    }
  });

  const deleteResults = await Promise.all(deleteTasks);

  const deletedImageIds = [];
  const deletedImages = [];
  const failedImages = [];

  for (const result of deleteResults) {
    if (result.success) {
      deletedImageIds.push(result.image.id);

      deletedImages.push({
        id: result.image.id,
        file_name: result.image.file_name,
      });
    } else {
      failedImages.push({
        id: result.image.id,
        file_name: result.image.file_name,
        message: result.message,
      });
    }
  }

  for (const imageId of uniqueImageIds) {
    const imageWasFound = images.some((image) => Number(image.id) === imageId);

    if (!imageWasFound) {
      failedImages.push({
        id: imageId,
        file_name: null,
        message: 'Gambar tidak ditemukan atau tidak dapat dihapus',
      });
    }
  }

  if (deletedImageIds.length > 0) {
    await imageManagementRepository.markImagesAsDeleted(deletedImageIds, new Date());
  }

  return {
    requested_count: uniqueImageIds.length,
    deleted_count: deletedImages.length,
    failed_count: failedImages.length,
    deleted: deletedImages,
    failed: failedImages,
  };
};

