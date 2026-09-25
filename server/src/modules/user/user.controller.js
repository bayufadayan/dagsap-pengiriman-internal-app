import { asyncHandler } from '#shared/utils/async-handler';

import { getUserByIdService, getUsersService } from './user.service.js';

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
