import { asyncHandler } from '#utils/asyncHandler';
import { getMonitoringShipmentsService } from '#services/monitoring.service';

export const getMonitoringShipments = asyncHandler(async (req, res) => {
  const monitoringData = await getMonitoringShipmentsService();

  return res.status(200).json({
    success: true,
    message: 'Data monitoring shipment berhasil diambil',
    data: monitoringData,
  });
});
