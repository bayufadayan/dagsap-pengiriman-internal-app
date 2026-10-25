import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './update.service.js';

export const listUpdatesController = asyncHandler(async (req, res) => {
  const data = await service.listUpdatesService(req.user, req.validatedQuery);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar pembaruan berhasil diambil', data });
});
export const getLatestUpdateController = asyncHandler(async (req, res) => {
  const data = await service.getLatestUpdateService(req.user);
  return res
    .status(200)
    .json({ success: true, message: 'Pembaruan terbaru berhasil diambil', data });
});
export const getUpdateController = asyncHandler(async (req, res) => {
  const data = await service.getUpdateService(req.user, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail pembaruan berhasil diambil', data });
});
