import { asyncHandler } from '#utils/asyncHandler';
import {
  scanItemSchema,
  confirmPickupSchema,
  confirmDeliverySchema,
  reportIssueSchema,
} from '#validations/driver.validation';
import {
  getAvailableDriversService,
  getDriverTasksService,
  getDriverTaskDetailService,
  scanItemService,
  confirmPickupService,
  confirmDeliveryService,
  reportIssueService,
  getDriverHistoryService,
} from '#services/driver.service';

// GET /api/drivers/available — Admin
export const getAvailableDrivers = asyncHandler(async (req, res) => {
  const drivers = await getAvailableDriversService();

  return res.status(200).json({
    success: true,
    message: 'Daftar driver tersedia berhasil diambil',
    data: drivers,
  });
});

// GET /api/drivers/tasks — Driver, Admin
// Admin bisa lihat semua task; Driver hanya miliknya
export const getDriverTasks = asyncHandler(async (req, res) => {
  const tasks = await getDriverTasksService(req.user);

  return res.status(200).json({
    success: true,
    message: 'Daftar tugas berhasil diambil',
    data: tasks,
  });
});

// GET /api/drivers/tasks/:assignmentId — Driver, Admin
export const getDriverTaskDetail = asyncHandler(async (req, res) => {
  const task = await getDriverTaskDetailService(req.params.assignmentId, req.user);

  return res.status(200).json({
    success: true,
    message: 'Detail tugas berhasil diambil',
    data: task,
  });
});

// POST /api/drivers/tasks/:assignmentId/scan — Driver
export const scanItem = asyncHandler(async (req, res) => {
  const validatedData = scanItemSchema.parse(req.body);
  const result = await scanItemService(req.params.assignmentId, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Scan barang berhasil',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/confirm-pickup — Driver
export const confirmPickup = asyncHandler(async (req, res) => {
  const validatedData = confirmPickupSchema.parse(req.body);
  const result = await confirmPickupService(req.params.assignmentId, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Pickup berhasil dikonfirmasi',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/confirm-delivery — Driver
export const confirmDelivery = asyncHandler(async (req, res) => {
  const validatedData = confirmDeliverySchema.parse(req.body);
  const result = await confirmDeliveryService(req.params.assignmentId, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Delivery berhasil dikonfirmasi',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/report-issue — Driver
export const reportIssue = asyncHandler(async (req, res) => {
  const validatedData = reportIssueSchema.parse(req.body);
  const result = await reportIssueService(req.params.assignmentId, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Masalah berhasil dilaporkan',
    data: result,
  });
});

// GET /api/drivers/history — Driver, Admin
export const getDriverHistory = asyncHandler(async (req, res) => {
  const history = await getDriverHistoryService(req.user);

  return res.status(200).json({
    success: true,
    message: 'Riwayat tugas berhasil diambil',
    data: history,
  });
});
