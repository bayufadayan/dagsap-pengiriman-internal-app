import fs from 'fs/promises';
import path from 'path';

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const MIME_EXTENSION_MAP = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const saveUploadedImage = async (file, fileNamePrefix) => {
  if (!file) {
    return null;
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    throw new Error('File harus berupa gambar JPG, PNG, atau WEBP');
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const extension = MIME_EXTENSION_MAP[file.mimetype];
  const fileName = `${fileNamePrefix}${extension}`;
  const filePath = path.join(uploadDir, fileName);

  await fs.writeFile(filePath, file.buffer);

  return `/uploads/${fileName}`;
};
