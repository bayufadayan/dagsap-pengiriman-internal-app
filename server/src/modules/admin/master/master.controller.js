import { asyncHandler } from '#shared/utils/async-handler';

import * as masterService from './master.service.js';

export const adminMasterControllers = {
  listLocations: asyncHandler(async (req, res) => {
    const data = await masterService.listAdminLocations(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Daftar lokasi berhasil diambil', data });
  }),
  locationSummary: asyncHandler(async (req, res) => {
    const data = await masterService.getAdminLocationSummary();
    return res.status(200).json({ success: true, message: 'Statistik lokasi berhasil diambil', data });
  }),
  getLocation: asyncHandler(async (req, res) => {
    const data = await masterService.getAdminLocation(req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Detail lokasi berhasil diambil', data });
  }),
  createLocation: asyncHandler(async (req, res) => {
    const data = await masterService.createAdminLocation(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'Lokasi berhasil dibuat', data });
  }),
  updateLocation: asyncHandler(async (req, res) => {
    const data = await masterService.updateAdminLocation(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'Lokasi berhasil diperbarui', data });
  }),
  deleteLocation: asyncHandler(async (req, res) => {
    await masterService.deleteAdminLocation(req.user, req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Lokasi berhasil dihapus', data: null });
  }),
  locationRelated: asyncHandler(async (req, res) => {
    const data = await masterService.listAdminRelated('location', req.validatedParams.id, req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Relasi lokasi berhasil diambil', data });
  }),
  listUsers: asyncHandler(async (req, res) => {
    const data = await masterService.listAdminUsers(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Daftar user berhasil diambil', data });
  }),
  roleSummary: asyncHandler(async (req, res) => {
    const data = await masterService.getAdminRoleSummary();
    return res.status(200).json({ success: true, message: 'Ringkasan role berhasil diambil', data });
  }),
  getUser: asyncHandler(async (req, res) => {
    const data = await masterService.getAdminUser(req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'Detail user berhasil diambil', data });
  }),
  createUser: asyncHandler(async (req, res) => {
    const data = await masterService.createAdminUser(req.user, req.validatedBody);
    return res.status(201).json({ success: true, message: 'User berhasil dibuat', data });
  }),
  updateUser: asyncHandler(async (req, res) => {
    const data = await masterService.updateAdminUser(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'User berhasil diperbarui', data });
  }),
  updateRoles: asyncHandler(async (req, res) => {
    const data = await masterService.updateAdminUserRoles(req.user, req.validatedParams.id, req.validatedBody);
    return res.status(200).json({ success: true, message: 'Role user berhasil diperbarui', data });
  }),
  deleteUser: asyncHandler(async (req, res) => {
    await masterService.deleteAdminUser(req.user, req.validatedParams.id);
    return res.status(200).json({ success: true, message: 'User berhasil dihapus', data: null });
  }),
  userRelated: asyncHandler(async (req, res) => {
    const data = await masterService.listAdminRelated('user', req.validatedParams.id, req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Relasi user berhasil diambil', data });
  }),
};
