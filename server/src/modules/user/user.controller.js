import { asyncHandler } from '#shared/utils/async-handler';

import { getUsersService } from './user.service.js';

export const getUsersController = asyncHandler(async (req, res) => {
  const result = await getUsersService(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar user berhasil diambil',
    data: result,
  });
});
