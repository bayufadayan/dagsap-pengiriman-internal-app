import { asyncHandler } from '#shared/utils/async-handler';

import {
  addShipmentsToBoxService,
  assignDriverToBoxService,
  cancelDriverAssignmentService,
  clearBoxShipmentsService,
  createBoxService,
  deleteBoxService,
  entrustBoxShipmentsService,
  forwardBoxShipmentsService,
  getBoxHistoryService,
  getBoxShipmentsService,
  getForwardBoxOptionsService,
  getManageBoxesService,
  lockBoxService,
  removeShipmentsFromBoxService,
  unloadBoxShipmentsService,
  unlockBoxService,
  updateBoxDetailsService,
} from './box.service.js';

export const getBoxHistoryController = asyncHandler(async (req, res) => {
  const data = await getBoxHistoryService(req.user.id, req.validatedQuery);
  return res
    .status(200)
    .json({ success: true, message: 'Riwayat box berhasil diambil', data });
});

export const getManageBoxesController = asyncHandler(async (req, res) => {
  const data = await getManageBoxesService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Data kelola box berhasil diambil',
    data,
  });
});

export const getForwardBoxOptionsController = asyncHandler(async (req, res) => {
  const data = await getForwardBoxOptionsService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Daftar box tujuan berhasil diambil',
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

export const lockBoxController = asyncHandler(async (req, res) => {
  const data = await lockBoxService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dikunci',
    data,
  });
});

export const unlockBoxController = asyncHandler(async (req, res) => {
  const data = await unlockBoxService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dibuka kembali',
    data,
  });
});

export const clearBoxShipmentsController = asyncHandler(async (req, res) => {
  const data = await clearBoxShipmentsService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: data.removed_count > 0 ? 'Box berhasil dikosongkan' : 'Box sudah kosong',
    data,
  });
});

export const deleteBoxController = asyncHandler(async (req, res) => {
  const data = await deleteBoxService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dihapus',
    data,
  });
});

export const addShipmentsToBoxController = asyncHandler(async (req, res) => {
  const data = await addShipmentsToBoxService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(201).json({
    success: true,
    message: `${data.added_count} shipment berhasil dimasukkan ke box`,
    data,
  });
});

export const removeShipmentsFromBoxController = asyncHandler(async (req, res) => {
  const data = await removeShipmentsFromBoxService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: `${data.removed_count} shipment berhasil dikeluarkan dari box`,
    data,
  });
});

export const assignDriverToBoxController = asyncHandler(async (req, res) => {
  const data = await assignDriverToBoxService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(201).json({
    success: true,
    message: 'Driver berhasil ditugaskan ke box',
    data,
  });
});

export const cancelDriverAssignmentController = asyncHandler(async (req, res) => {
  const data = await cancelDriverAssignmentService(req.user, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Penugasan driver berhasil dibatalkan',
    data,
  });
});

export const unloadBoxShipmentsController = asyncHandler(async (req, res) => {
  const data = await unloadBoxShipmentsService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: `${data.removed_count} shipment berhasil dikeluarkan dari box`,
    data,
  });
});

export const forwardBoxShipmentsController = asyncHandler(async (req, res) => {
  const data = await forwardBoxShipmentsService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: `${data.forwarded_count} shipment berhasil diteruskan`,
    data,
  });
});

export const entrustBoxShipmentsController = asyncHandler(async (req, res) => {
  const data = await entrustBoxShipmentsService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: `${data.entrusted_count} shipment berhasil dititipkan ke kurir`,
    data,
  });
});
