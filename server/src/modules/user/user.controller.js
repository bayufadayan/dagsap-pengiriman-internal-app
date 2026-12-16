import { asyncHandler } from '#shared/utils/async-handler';

import {
  deleteUserService,
  getMyProfileService,
  getUserByIdService,
  getUsersService,
  replaceUserRolesService,
  updateMyNavigationModeService,
  updateMySignatureService,
  updateUserService,
} from './user.service.js';

export const getUsersController = asyncHandler(async (req, res) => {
  const result = await getUsersService(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar user berhasil diambil',
    data: result,
  });
});

export const getUserByIdController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  const user = await getUserByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail user berhasil diambil',
    data: user,
  });
});

export const updateUserController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  const user = await updateUserService(id, req.validatedBody);

  return res.status(200).json({
    success: true,
    message: 'User berhasil diperbarui',
    data: user,
  });
});

export const deleteUserController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  await deleteUserService(id);

  return res.status(200).json({
    success: true,
    message: 'User berhasil dihapus',
    data: null,
  });
});

export const updateMyNavigationModeController = asyncHandler(async (req, res) => {
  const result = await updateMyNavigationModeService(
    req.user.id,
    req.validatedBody.navigation_mode
  );

  return res.status(200).json({
    success: true,
    message: 'Tampilan menu berhasil diperbarui',
    data: result,
  });
});

export const replaceUserRolesController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const { primary_role, roles } = req.validatedBody;

  const user = await replaceUserRolesService(id, primary_role, roles);

  return res.status(200).json({
    success: true,
    message: 'Role user berhasil diperbarui',
    data: user,
  });
});

export const getMyProfileController = asyncHandler(async (req, res) => {
  const data = await getMyProfileService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Profil berhasil diambil',
    data,
  });
});

export const updateMySignatureController = asyncHandler(async (req, res) => {
  const data = await updateMySignatureService(req.user.id, req.files);

  return res.status(200).json({
    success: true,
    message: 'Tanda tangan berhasil disimpan',
    data,
  });
});
