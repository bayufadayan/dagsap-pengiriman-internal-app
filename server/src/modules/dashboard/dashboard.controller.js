import { asyncHandler } from '#shared/utils/async-handler';

import { getUserDashboardService } from './dashboard.service.js';

export const getUserDashboardController = asyncHandler(async (req, res) => {
  const data = await getUserDashboardService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Dashboard user berhasil diambil',
    data,
  });
});
