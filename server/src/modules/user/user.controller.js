import { asyncHandler } from '#shared/utils/async-handler';

import {
  createUserService,
  deleteUserService,
  getUserByIdService,
  getUsersService,
  updateMyNavigationModeService,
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

export const createUserController = asyncHandler(async (req, res) => {
  const {
    employee_id,
    name,
    email,
    password,
    role,
    phone,
    position,
    default_location_id,
  } = req.validatedBody;

  const user = await createUserService({
    employeeId: employee_id,
    name,
    email,
    password,
    role,
    phone,
    position,
    defaultLocationId: default_location_id,
  });

  return res.status(201).json({
    success: true,
    message: 'User berhasil dibuat',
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

export const updateMyNavigationModeController = asyncHandler(
  async (req, res) => {
    const result = await updateMyNavigationModeService(
      req.user.id,
      req.validatedBody.navigation_mode
    );

    return res.status(200).json({
      success: true,
      message: 'Tampilan menu berhasil diperbarui',
      data: result,
    });
  }
);
