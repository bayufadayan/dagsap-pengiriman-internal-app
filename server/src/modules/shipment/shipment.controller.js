import { asyncHandler } from '#shared/utils/async-handler';

import { createShipmentStandardService } from './shipment.service.js';

export const createShipmentController = asyncHandler(async (req, res) => {
  const shipment = await createShipmentStandardService(
    req.user.id,
    req.validatedBody
  );

  return res.status(201).json({
    success: true,
    message: 'Shipment berhasil dibuat',
    data: shipment,
  });
});
