import fs from 'fs/promises';
import path from 'path';

import { AppError } from '#errors/app.error';

const ALLOWED_IMAGE_MIME_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
];

const MIME_EXTENSION_MAP = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

const sanitizeFileName = (value) => {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-_]/g, '');
};

const getBaseUrl = (req) => {
    return `${req.protocol}://${req.get('host')}`;
};

export const uploadImagesService = async (files, req) => {
    if (!files || files.length === 0) {
        throw new AppError('Minimal upload satu gambar', 400);
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const result = {};

    for (const file of files) {
        if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
            throw new AppError('File harus berupa gambar JPG, PNG, atau WEBP', 400);
        }

        const originalFieldName = file.fieldname;
        const safeFieldName = sanitizeFileName(originalFieldName);

        if (!safeFieldName) {
            throw new AppError(`Nama field "${originalFieldName}" tidak valid`, 400);
        }

        if (result[originalFieldName]) {
            throw new AppError(`Field "${originalFieldName}" tidak boleh duplikat`, 400);
        }

        const extension = MIME_EXTENSION_MAP[file.mimetype];

        if (!extension) {
            throw new AppError('Format gambar tidak didukung', 400);
        }

        const fileName = `${safeFieldName}${extension}`;
        const filePath = path.join(uploadDir, fileName);

        await fs.writeFile(filePath, file.buffer);

        const imageUrl = `${getBaseUrl(req)}/uploads/${fileName}`;

        result[originalFieldName] = imageUrl;
    }

    return result;
};