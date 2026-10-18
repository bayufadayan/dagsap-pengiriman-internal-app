import { asyncHandler } from '#shared/utils/async-handler';

import {
  getAdminDashboardOverview,
  getAdminDashboardTrends,
  getAdminDashboardRankings,
  getAdminDashboardAlerts,
  getAdminDashboardRecent,
} from './dashboard.service.js';

export const dashboardControllers = {
  overview: asyncHandler(async (req, res) => {
    const data = await getAdminDashboardOverview(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Ringkasan dashboard berhasil diambil', data });
  }),
  trends: asyncHandler(async (req, res) => {
    const data = await getAdminDashboardTrends(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Tren dashboard berhasil diambil', data });
  }),
  rankings: asyncHandler(async (req, res) => {
    const data = await getAdminDashboardRankings(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Ranking dashboard berhasil diambil', data });
  }),
  alerts: asyncHandler(async (req, res) => {
    const data = await getAdminDashboardAlerts(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Indikator operasional berhasil diambil', data });
  }),
  recent: asyncHandler(async (req, res) => {
    const data = await getAdminDashboardRecent(req.validatedQuery);
    return res.status(200).json({ success: true, message: 'Aktivitas terbaru berhasil diambil', data });
  }),
};
