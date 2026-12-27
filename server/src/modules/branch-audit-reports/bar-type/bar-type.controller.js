import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-type.service.js';

export const listBarTypesController = asyncHandler(async (req, res) => {
  const data = await service.listBarTypes();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar type BAR berhasil diambil', data });
});

export const getBarTypeController = asyncHandler(async (req, res) => {
  const data = await service.getBarType(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail type BAR berhasil diambil', data });
});

export const createBarTypeController = asyncHandler(async (req, res) => {
  const data = await service.createBarType(req.validatedBody);
  return res.status(201).json({ success: true, message: 'Type BAR berhasil dibuat', data });
});

export const patchBarTypeController = asyncHandler(async (req, res) => {
  const data = await service.patchBarType(req.validatedParams.id, req.validatedBody);
  return res
    .status(200)
    .json({ success: true, message: 'Type BAR berhasil diperbarui', data });
});

export const deleteBarTypeController = asyncHandler(async (req, res) => {
  await service.deleteBarType(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Type BAR berhasil dihapus', data: null });
});
