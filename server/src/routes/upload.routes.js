import express from 'express';
import multer from 'multer';

import { uploadImages, uploadImagesLegacy } from '#controllers/upload.controller';
import { authenticate } from '#middlewares/auth.middleware';

const router = express.Router();

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(new Error('File harus berupa gambar JPG, PNG, atau WEBP'), false);
  }

  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per file
  },
});

router.use(authenticate);

router.post('/legacy', upload.any(), uploadImagesLegacy);
router.post('/', upload.any(), uploadImages);

export default router;
