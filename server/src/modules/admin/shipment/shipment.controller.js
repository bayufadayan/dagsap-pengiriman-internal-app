import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './shipment.service.js';

export const listShipments = asyncHandler(async (req, res) => {
  const data = await service.listAdminShipments(req.validatedQuery);
  return res.status(200).json({ success: true, message: 'Daftar shipment berhasil diambil', data });
});
export const createShipment = asyncHandler(async (req, res) => {
  const data = await service.createAdminShipment(req.user, req.validatedBody);
  return res.status(201).json({ success: true, message: 'Shipment berhasil dibuat', data });
});
export const getShipment = asyncHandler(async (req, res) => {
  const data = await service.getAdminShipment(req.validatedParams.id);
  return res.status(200).json({ success: true, message: 'Detail shipment berhasil diambil', data });
});
export const updateShipment = asyncHandler(async (req, res) => {
  const data = await service.updateAdminShipment(req.user, req.validatedParams.id, req.validatedBody);
  return res.status(200).json({ success: true, message: 'Shipment berhasil diperbarui', data });
});
export const createItem = asyncHandler(async (req, res) => {
  const data = await service.createAdminShipmentItem(req.user, req.validatedParams.id, req.validatedBody);
  return res.status(201).json({ success: true, message: 'Item berhasil ditambahkan', data });
});
export const updateItem = asyncHandler(async (req, res) => {
  const data = await service.updateAdminShipmentItem(req.user, req.validatedParams.id, req.validatedParams.itemId, req.validatedBody);
  return res.status(200).json({ success: true, message: 'Item berhasil diperbarui', data });
});
export const deleteItem = asyncHandler(async (req, res) => {
  const data = await service.deleteAdminShipmentItem(req.user, req.validatedParams.id, req.validatedParams.itemId, req.validatedBody.reason);
  return res.status(200).json({ success: true, message: 'Item berhasil dihapus', data });
});
export const cancelShipment = asyncHandler(async (req, res) => {
  const data = await service.cancelAdminShipment(req.user, req.validatedParams.id, req.validatedBody.reason);
  return res.status(200).json({ success: true, message: 'Shipment dibatalkan', data });
});
export const confirmShipment = asyncHandler(async (req, res) => {
  const data = await service.confirmAdminShipment(req.user, req.validatedParams.id, req.validatedBody.reason);
  return res.status(200).json({ success: true, message: 'Shipment dikonfirmasi', data });
});
export const forceConfirmShipment = asyncHandler(async (req, res) => {
  const data = await service.forceConfirmAdminShipment(req.user, req.validatedParams.id, req.validatedBody);
  return res.status(200).json({ success: true, message: 'Shipment dikonfirmasi secara manual', data });
});
export const listTracking = asyncHandler(async (req, res) => {
  const data = await service.listAdminTracking(req.validatedQuery);
  return res.status(200).json({ success: true, message: 'Daftar tracking berhasil diambil', data });
});
export const getTracking = asyncHandler(async (req, res) => {
  const data = await service.getAdminTracking(req.validatedParams.id);
  return res.status(200).json({ success: true, message: 'Detail event tracking berhasil diambil', data });
});
export const annotateTracking = asyncHandler(async (req, res) => {
  const data = await service.annotateAdminTracking(req.user, req.validatedParams.id, req.validatedBody.reason);
  return res.status(201).json({ success: true, message: 'Catatan koreksi berhasil ditambahkan', data });
});
