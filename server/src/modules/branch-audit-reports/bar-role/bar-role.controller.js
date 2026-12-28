import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-role.service.js';

export const getRoleSettingsController = asyncHandler(async (req, res) => {
  const data = await service.getRoleSettings(req.validatedParams.id);
  return res.json({ success: true, data });
});

export const saveRoleSettingsController = asyncHandler(async (req, res) => {
  const data = await service.saveRoleSettings(req.validatedParams?.id, req.validatedBody);
  return res.json({ success: true, data });
});

export const listBarRolesController = asyncHandler(async (req, res) => {
  const data = await service.listBarRoles();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar role BAR berhasil diambil', data });
});

export const getBarRoleUsersController = asyncHandler(async (req, res) => {
  const data = await service.getBarRoleUsers(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar user role BAR berhasil diambil', data });
});

export const getBarRoleController = asyncHandler(async (req, res) => {
  const data = await service.getBarRole(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail role BAR berhasil diambil', data });
});

export const createBarRoleController = asyncHandler(async (req, res) => {
  const data = await service.createBarRole(req.validatedBody);
  return res.status(201).json({ success: true, message: 'Role BAR berhasil dibuat', data });
});

export const patchBarRoleController = asyncHandler(async (req, res) => {
  const data = await service.patchBarRole(req.validatedParams.id, req.validatedBody);
  return res
    .status(200)
    .json({ success: true, message: 'Role BAR berhasil diperbarui', data });
});

export const deleteBarRoleController = asyncHandler(async (req, res) => {
  await service.deleteBarRole(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Role BAR berhasil dihapus', data: null });
});

export const replaceBarRoleUsersController = asyncHandler(async (req, res) => {
  const data = await service.replaceBarRoleUsers(
    req.validatedParams.id,
    req.validatedBody.user_ids
  );
  return res
    .status(200)
    .json({ success: true, message: 'User role BAR berhasil diperbarui', data });
});
