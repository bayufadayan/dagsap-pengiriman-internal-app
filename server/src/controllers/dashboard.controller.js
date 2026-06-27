import { asyncHandler } from '#utils/asyncHandler';
import { getUserDashboardDataService, getPicDashboardDataService } from '#services/dashboard.service';

export const getUserDashboardData = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const result = await getUserDashboardDataService(userId);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard user berhasil diambil',
    data: result,
  });
});

export const getPicDashboardData = asyncHandler(async (req, res) => {
  const result = await getPicDashboardDataService(req.user);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard PIC berhasil diambil',
    data: result,
  });
});
