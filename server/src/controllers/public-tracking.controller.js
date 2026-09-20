import { getPublicTrackingByCodeService } from '#services/public-tracking.service';
import { asyncHandler } from '#utils/async-handler';
import { publicTrackingParamSchema } from '#validations/public-tracking.validation';

export const getPublicTrackingByCode = asyncHandler(async (req, res) => {
  const { shipmentCode } = publicTrackingParamSchema.parse(req.params);
  const tracking = await getPublicTrackingByCodeService(shipmentCode);

  return res.status(200).json({
    success: true,
    message: 'Tracking shipment berhasil diambil',
    data: tracking,
  });
});
