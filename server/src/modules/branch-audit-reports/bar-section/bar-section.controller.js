import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-section.service.js';

export const listBarSectionsController = asyncHandler(async (req, res) => {
  const data = await service.listBarSections();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar section BAR berhasil diambil', data });
});

export const getBarSectionController = asyncHandler(async (req, res) => {
  const data = await service.getBarSection(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail section BAR berhasil diambil', data });
});

export const createBarSectionController = asyncHandler(async (req, res) => {
  const data = await service.createBarSection(req.validatedBody);
  return res
    .status(201)
    .json({ success: true, message: 'Section BAR berhasil dibuat', data });
});

export const patchBarSectionController = asyncHandler(async (req, res) => {
  const data = await service.patchBarSection(req.validatedParams.id, req.validatedBody);
  return res
    .status(200)
    .json({ success: true, message: 'Section BAR berhasil diperbarui', data });
});

export const deleteBarSectionController = asyncHandler(async (req, res) => {
  await service.deleteBarSection(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Section BAR berhasil dihapus', data: null });
});
