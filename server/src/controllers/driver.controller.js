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
export const getDriverTasks = asyncHandler(async (req, res) => {
  const tasks = await getDriverTasksService(req.user);

  return res.status(200).json({
    success: true,
    message: 'Daftar tugas driver berhasil diambil',
    data: tasks,
  });
});

// GET /api/drivers/tasks/:assignmentId — Driver, Admin
export const getDriverTaskDetail = asyncHandler(async (req, res) => {
  const task = await getDriverTaskDetailService(
    req.params.assignmentId,
    req.user
  );

  return res.status(200).json({
    success: true,
    message: 'Detail tugas driver berhasil diambil',
    data: task,
  });
});

// POST /api/drivers/tasks/:assignmentId/scan — Driver
// Endpoint ini hanya untuk validasi scan satu-per-satu di FE.
// Perubahan status pickup/delivery tetap dilakukan di confirm-pickup / confirm-delivery.
export const scanItem = asyncHandler(async (req, res) => {
  const validatedPayload = scanItemSchema.parse(req.body);

  const result = await scanItemService(
    req.params.assignmentId,
    req.user.id,
    validatedPayload
  );

  return res.status(200).json({
    success: true,
    message: 'Barang berhasil divalidasi',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/confirm-pickup — Driver
export const confirmPickup = asyncHandler(async (req, res) => {
  const validatedPayload = confirmPickupSchema.parse(req.body);

  const result = await confirmPickupService(
    req.params.assignmentId,
    req.user.id,
    validatedPayload
  );

  return res.status(200).json({
    success: true,
    message: 'Pickup berhasil dikonfirmasi',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/confirm-delivery — Driver
export const confirmDelivery = asyncHandler(async (req, res) => {
  const validatedPayload = confirmDeliverySchema.parse(req.body);

  const result = await confirmDeliveryService(
    req.params.assignmentId,
    req.user.id,
    validatedPayload
  );

  return res.status(200).json({
    success: true,
    message: 'Delivery berhasil dikonfirmasi',
    data: result,
  });
});

// POST /api/drivers/tasks/:assignmentId/report-issue — Driver
export const reportIssue = asyncHandler(async (req, res) => {
  const validatedPayload = reportIssueSchema.parse(req.body);

  const result = await reportIssueService(
    req.params.assignmentId,
    req.user.id,
    validatedPayload
  );

  return res.status(200).json({
    success: true,
    message: 'Masalah pengiriman berhasil dilaporkan',
    data: result,
  });
});

// GET /api/drivers/history — Driver, Admin
export const getDriverHistory = asyncHandler(async (req, res) => {
  const history = await getDriverHistoryService(req.user);

  return res.status(200).json({
    success: true,
    message: 'Riwayat tugas driver berhasil diambil',
    data: history,
  });
});
