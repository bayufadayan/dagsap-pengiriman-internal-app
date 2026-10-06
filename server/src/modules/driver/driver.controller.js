import { asyncHandler } from '#shared/utils/async-handler';

import { getDriverMonitoringService } from './driver.service.js';

export const getDriverMonitoringController = asyncHandler(async (req, res) => {
  const data = await getDriverMonitoringService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Monitoring driver berhasil diambil',
    data,
  });
});
