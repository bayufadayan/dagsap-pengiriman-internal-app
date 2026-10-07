import { asyncHandler } from '#shared/utils/async-handler';

import {
  createBoxService,
  getBoxShipmentsService,
  getManageBoxesService,
  updateBoxDetailsService,
} from './box.service.js';

export const getManageBoxesController = asyncHandler(async (req, res) => {
  const data = await getManageBoxesService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Data kelola box berhasil diambil',
    data,
  });
});

export const getBoxShipmentsController = asyncHandler(async (req, res) => {
  const data = await getBoxShipmentsService(
    req.validatedParams.id,
    req.user.id,
    req.validatedQuery.active_only
  );

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment box berhasil diambil',
    data,
  });
});

export const createBoxController = asyncHandler(async (req, res) => {
  const data = await createBoxService(req.user.id, req.validatedBody);

  return res.status(201).json({
    success: true,
    message: 'Box berhasil dibuat',
    data,
  });
});

export const updateBoxDetailsController = asyncHandler(async (req, res) => {
  const data = await updateBoxDetailsService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: 'Box berhasil diperbarui',
    data,
  });
});
