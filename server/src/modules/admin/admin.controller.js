import { asyncHandler } from '#shared/utils/async-handler';

import {
  getAdminAuditLogByIdService,
  getAdminAuditLogsService,
} from './admin.service.js';

export const getAdminAuditLogsController = asyncHandler(async (req, res) => {
  const data = await getAdminAuditLogsService(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Aktivitas admin berhasil diambil',
    data,
  });
});

export const getAdminAuditLogByIdController = asyncHandler(async (req, res) => {
  const data = await getAdminAuditLogByIdService(req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Detail aktivitas admin berhasil diambil',
    data,
  });
});
