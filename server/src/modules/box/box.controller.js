import { asyncHandler } from '#shared/utils/async-handler';

import { getManageBoxesService } from './box.service.js';

export const getManageBoxesController = asyncHandler(async (req, res) => {
  const data = await getManageBoxesService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Data kelola box berhasil diambil',
    data,
  });
});
