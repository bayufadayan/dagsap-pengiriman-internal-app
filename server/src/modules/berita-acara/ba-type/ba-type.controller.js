import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-type.service.js';

export const listBaTypesController = asyncHandler(async (req, res) => {
  const data = await service.listBaTypes();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar tipe BA berhasil diambil', data });
});

export const getBaTypeController = asyncHandler(async (req, res) => {
  const data = await service.getBaType(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail tipe BA berhasil diambil', data });
});

export const downloadBaTypeTemplateController = asyncHandler(async (req, res) => {
  const file = await service.downloadBaTypeTemplate(req.validatedParams.id);
  res.attachment(file.fileName);
  res.set('Content-Type', file.mimeType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, no-store');
  return res.send(file.buffer);
});

export const createBaTypeController = asyncHandler(async (req, res) => {
  const data = await service.createBaType(req.user, req.validatedBody);
  return res.status(201).json({ success: true, message: 'Tipe BA berhasil dibuat', data });
});

export const uploadBaTypeTemplateController = asyncHandler(async (req, res) => {
  const data = await service.uploadBaTypeTemplate(req.user, req.file);
  return res
    .status(201)
    .json({ success: true, message: 'Template BA berhasil diupload', data });
});

export const patchBaTypeController = asyncHandler(async (req, res) => {
  const data = await service.patchBaType(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );
  return res
    .status(200)
    .json({ success: true, message: 'Tipe BA berhasil diperbarui', data });
});
