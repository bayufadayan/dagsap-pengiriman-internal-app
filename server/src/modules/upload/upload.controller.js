import { asyncHandler } from '#shared/utils/async-handler';

import { deleteImagesService, uploadImagesService } from './upload.service.js';

export const uploadImagesController = asyncHandler(async (req, res) => {
  const images = await uploadImagesService({
    files: req.files,
    sourceType: req.body.source_type,
    uploadedById: req.user.id,
  });

  return res.status(201).json({
    success: true,
    message: 'Gambar berhasil diupload',
    data: images,
  });
});

export const deleteImagesController = asyncHandler(async (req, res) => {
  const result = await deleteImagesService({
    imageIds: req.body.image_management_ids,
    userId: req.user.id,
  });

  const message =
    result.failed_count > 0
      ? 'Penghapusan gambar selesai dengan beberapa kegagalan'
      : 'Gambar berhasil dihapus';

  return res.status(200).json({
    success: true,
    message,
    data: result,
  });
});
