import { asyncHandler } from '#utils/asyncHandler';
import { getUserDashboardService } from '#services/dashboard.service';

export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const dashboardData = await getUserDashboardService(userId);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard berhasil diambil',
    data: dashboardData,
  });
});
