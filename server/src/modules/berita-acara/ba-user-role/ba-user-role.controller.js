import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-user-role.service.js';

export const listBaUserRolesController = asyncHandler(async (req, res) => {
  const data = await service.listBaUserRoles();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar role BA berhasil diambil', data });
});

export const createBaUserRoleController = asyncHandler(async (req, res) => {
  const data = await service.createBaUserRole(req.user, req.validatedBody);
  return res
    .status(201)
    .json({ success: true, message: 'Role BA berhasil ditambahkan', data });
});

export const replaceBaUserRolesController = asyncHandler(async (req, res) => {
  const data = await service.replaceBaUserRoles(
    req.user,
    req.validatedParams.userId,
    req.validatedBody.roles,
    req.validatedBody.expected_roles
  );
  return res
    .status(200)
    .json({ success: true, message: 'Role BA berhasil diperbarui', data });
});

export const deleteBaUserRoleController = asyncHandler(async (req, res) => {
  await service.deleteBaUserRole(req.user, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Role BA berhasil dihapus', data: null });
});
