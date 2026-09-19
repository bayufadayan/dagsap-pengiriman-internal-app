import { asyncHandler } from '#utils/async-handler';
import {
  getProfileService,
  updateProfileService,
  getAllUsersService,
  getUserByIdService,
  updateUserByIdService,
  deleteUserByIdService,
  searchUsersService,
  getDriversByPicLocationService,
  getDriverAssignmentOptionsService,
} from '#services/user.service';
import {
  updateProfileSchema,
  userQuerySchema,
  updateUserByAdminSchema,
  searchUserQuerySchema,
  driverByLocationQuerySchema,
} from '#validations/user.validation';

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
  const validatedQuery = userQuerySchema.parse(req.query);
  const users = await getAllUsersService(validatedQuery);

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
    message: 'Data pegawai berhasil dihapus permanen',
    data: null,
  });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { q, location_id, role, exclude_self } = searchUserQuerySchema.parse(
    req.query
  );
  const currentUserId = req.user?.id;

  const users = await searchUsersService({
    q,
    locationId: location_id,
    role,
    excludeSelf: exclude_self,
    currentUserId,
  });

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian pengguna berhasil diambil',
    data: users,
  });
});

export const getDrivers = asyncHandler(async (req, res) => {
  const validatedQuery = driverByLocationQuerySchema.parse(req.query);
  const drivers = await getDriversByPicLocationService(
    req.user,
    validatedQuery
  );

  return res.status(200).json({
    success: true,
    message: 'Daftar driver berhasil diambil',
    data: drivers,
  });
});

export const getDriverAssignmentOptions = asyncHandler(async (req, res) => {
  const drivers = await getDriverAssignmentOptionsService();

  return res.status(200).json({
    success: true,
    message: 'Opsi penugasan driver berhasil diambil',
    data: drivers,
  });
});
