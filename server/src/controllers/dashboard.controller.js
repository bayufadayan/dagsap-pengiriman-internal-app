import { asyncHandler } from '#utils/asyncHandler';

import {
  dashboardQuerySchema,
} from '#validations/dashboard.validation';

import {
  getUserDashboardService,
  getAdminDashboardService,
  getDriverDashboardService,
} from '#services/dashboard.service';

export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedQuery = dashboardQuerySchema.parse(req.query);

  const dashboardData = await getUserDashboardService(userId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard user berhasil diambil',
    data: dashboardData,
  });
});

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const validatedQuery = dashboardQuerySchema.parse(req.query);

  const dashboardData = await getAdminDashboardService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Data dashboard admin berhasil diambil',
    data: dashboardData,
  });
});

export const getDriverDashboard = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const validatedQuery = dashboardQuerySchema.parse(req.query);

  const dashboardData = await getDriverDashboardService(
    {
      id: driverId,
      role: req.user.role,
    },
    validatedQuery
  );

  return res.status(200).json({
    success: true,
    message: 'Data dashboard driver berhasil diambil',
    data: dashboardData,
  });
});
