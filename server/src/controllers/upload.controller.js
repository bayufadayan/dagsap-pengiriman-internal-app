import { asyncHandler } from '#utils/asyncHandler';
import { uploadImagesService } from '#services/upload.service';

export const uploadImages = asyncHandler(async (req, res) => {
    const files = req.files;

    const uploadedImages = await uploadImagesService(files, req);

    return res.status(201).json({
        success: true,
        message: 'Gambar berhasil diupload',
        data: uploadedImages,
    });
});