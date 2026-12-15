import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-user-role.service.js';

export const listBarUserRolesController = asyncHandler(async (req, res) => {
  const data = await service.listBarUserRoles();
  return res
    .status(200)
    .json({ success: true, message: 'Daftar user-role BAR berhasil diambil', data });
});

export const replaceBarUserRolesController = asyncHandler(async (req, res) => {
  const data = await service.replaceBarUserRoles(
    req.validatedParams.userId,
    req.validatedBody.bar_role_ids
  );
  return res
    .status(200)
    .json({ success: true, message: 'Role user BAR berhasil diperbarui', data });
});
