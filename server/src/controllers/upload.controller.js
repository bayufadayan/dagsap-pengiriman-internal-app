import { asyncHandler } from '#utils/asyncHandler';
import { uploadImagesService, uploadImagesViaSdeeApiService } from '#services/upload.service';

export const uploadImagesLegacy = asyncHandler(async (req, res) => {
    const files = req.files;

    const uploadedImages = await uploadImagesService(files, req);

    return res.status(201).json({
        success: true,
        message: 'Gambar berhasil diupload',
        data: uploadedImages,
    });
});

export const uploadImages = asyncHandler(async (req, res) => {
    const files = req.files;

    const uploadedImages = await uploadImagesViaSdeeApiService(files, req);

    return res.status(201).json({
        success: true,
        message: 'Gambar berhasil diupload',
        data: uploadedImages,
    });
});