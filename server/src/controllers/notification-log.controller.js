import {
  deleteNotificationLogByIdService,
  getAllNotificationLogsService,
  getNotificationLogByIdService,
  searchNotificationLogsService,
  updateNotificationLogByIdService,
} from '#services/notification-log.service';
import { asyncHandler } from '#utils/async-handler';
import {
  notificationLogIdParamSchema,
  notificationLogQuerySchema,
  searchNotificationLogQuerySchema,
  updateNotificationLogSchema,
} from '#validations/notification-log.validation';

export const searchNotificationLogs = asyncHandler(async (req, res) => {
  const validatedQuery = searchNotificationLogQuerySchema.parse(req.query);

  const notificationLogs = await searchNotificationLogsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian log notifikasi berhasil diambil',
    data: notificationLogs,
  });
});

export const getAllNotificationLogs = asyncHandler(async (req, res) => {
  const validatedQuery = notificationLogQuerySchema.parse(req.query);

  const result = await getAllNotificationLogsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar log notifikasi berhasil diambil',
    data: result,
  });
});

export const getNotificationLogById = asyncHandler(async (req, res) => {
  const { id } = notificationLogIdParamSchema.parse(req.params);

  const notificationLog = await getNotificationLogByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail log notifikasi berhasil diambil',
    data: notificationLog,
  });
});

export const updateNotificationLogById = asyncHandler(async (req, res) => {
  const { id } = notificationLogIdParamSchema.parse(req.params);
  const validatedData = updateNotificationLogSchema.parse(req.body);

  const notificationLog = await updateNotificationLogByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Log notifikasi berhasil diperbarui',
    data: notificationLog,
  });
});

export const deleteNotificationLogById = asyncHandler(async (req, res) => {
  const { id } = notificationLogIdParamSchema.parse(req.params);

  await deleteNotificationLogByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Log notifikasi berhasil dihapus permanen',
    data: null,
  });
});
