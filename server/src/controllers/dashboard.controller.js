import { asyncHandler } from '#utils/asyncHandler';
import { getUserDashboardService, getAdminDashboardService } from '#services/dashboard.service';

export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const dashboardData = await getUserDashboardService(userId);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard berhasil diambil',
    data: dashboardData,
  });
});

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const dashboardData = await getAdminDashboardService();

  return res.status(200).json({
    success: true,
    message: 'Data dashboard admin berhasil diambil',
    data: dashboardData,
  });
});
