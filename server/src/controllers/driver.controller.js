import { asyncHandler } from '#utils/asyncHandler';
import {
  getAvailableDriversService,
  getDriverTasksService,
  getDriverTaskDetailService,
  getDriverHistoryService,
  getDriverProfileService,
} from '#services/driver.service';

export const getAvailableDrivers = asyncHandler(async (req, res) => {
  const drivers = await getAvailableDriversService();

  return res.status(200).json({
    success: true,
    message: 'Daftar driver tersedia berhasil diambil',
    data: drivers,
  });
});

export const getDriverTasks = asyncHandler(async (req, res) => {
  const driverId = req.user.id;

  const tasks = await getDriverTasksService(driverId);

  return res.status(200).json({
    success: true,
    message: 'Daftar tugas driver berhasil diambil',
    data: tasks,
  });
});

export const getDriverTaskDetail = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { assignmentId } = req.params;

  const task = await getDriverTaskDetailService(driverId, assignmentId);

  return res.status(200).json({
    success: true,
    message: 'Detail tugas driver berhasil diambil',
    data: task,
  });
});

export const getDriverHistory = asyncHandler(async (req, res) => {
  const driverId = req.user.id;

  const histories = await getDriverHistoryService(driverId);

  return res.status(200).json({
    success: true,
    message: 'Riwayat tugas driver berhasil diambil',
    data: histories,
  });
});

export const getDriverProfile = asyncHandler(async (req, res) => {
  const driverId = req.user.id;

  const profile = await getDriverProfileService(driverId);

  return res.status(200).json({
    success: true,
    message: 'Profil driver berhasil diambil',
    data: profile,
  });
});
