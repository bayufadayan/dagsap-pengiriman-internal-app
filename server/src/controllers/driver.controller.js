import { asyncHandler } from '#utils/asyncHandler';
import {
  validateScanSchema,
  confirmPickupSchema,
  confirmDeliverySchema,
  reportIssueSchema,
} from '#validations/driver.validation';
import {
  getAvailableDriversService,
  getDriverTasksService,
  getDriverTaskDetailService,
  getDriverHistoryService,
  getDriverProfileService,
  validateDriverScanService,
  confirmDriverPickupService,
  confirmDriverDeliveryService,
  reportDriverIssueService,
} from '#services/driver.service';

// Kode sebelumnya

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

// Kode sebelumnya

export const validateDriverScan = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const validatedData = validateScanSchema.parse(req.body);

  const result = await validateDriverScanService(driverId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Scan barang berhasil divalidasi',
    data: result,
  });
});

export const confirmDriverPickup = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { assignmentId } = req.params;
  const validatedData = confirmPickupSchema.parse(req.body);

  const result = await confirmDriverPickupService(driverId, assignmentId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Pickup berhasil dikonfirmasi',
    data: result,
  });
});

export const confirmDriverDelivery = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { assignmentId } = req.params;
  const validatedData = confirmDeliverySchema.parse(req.body);

  const result = await confirmDriverDeliveryService(driverId, assignmentId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Delivery berhasil dikonfirmasi',
    data: result,
  });
});

export const reportDriverIssue = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const { assignmentId } = req.params;
  const validatedData = reportIssueSchema.parse(req.body);

  const result = await reportDriverIssueService(driverId, assignmentId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Masalah berhasil dilaporkan',
    data: result,
  });
});
