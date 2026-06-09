import { asyncHandler } from '#utils/asyncHandler';
import {
  getProfileService,
  updateProfileService,
  getAllUsersService,
  getUserByIdService,
  updateUserByIdService,
  deleteUserByIdService,
  searchUsersService,
} from '#services/user.service';
import { updateProfileSchema, updateUserByAdminSchema } from '#validations/user.validation';

export const getMyProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const user = await getProfileService(userId);

  return res.status(200).json({
    success: true,
    message: 'Profil berhasil diambil',
    data: user,
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedData = updateProfileSchema.parse(req.body);

  const updatedUser = await updateProfileService(userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Profil berhasil diperbarui',
    data: updatedUser,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;

  const users = await getAllUsersService(role);

  return res.status(200).json({
    success: true,
    message: 'Daftar pengguna berhasil diambil',
    data: users,
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await getUserByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail pengguna berhasil diambil',
    data: user,
  });
});

export const updateUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const validatedData = updateUserByAdminSchema.parse(req.body);

  const updatedUser = await updateUserByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Data pegawai berhasil diperbarui',
    data: updatedUser,
  });
});

export const deleteUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await deleteUserByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Data pegawai berhasil dihapus',
    data: null,
  });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { q, office_location_id } = req.query;

  const searchQuery = typeof q === 'string' ? q.trim() : '';
  const officeLocationId =
    typeof office_location_id === 'string' && office_location_id.trim()
      ? office_location_id.trim()
      : null;
  const currentUserId = req.user?.id;

  const users = await searchUsersService({
    searchQuery,
    officeLocationId,
    currentUserId,
  });

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian pengguna berhasil diambil',
    data: users,
  });
});

