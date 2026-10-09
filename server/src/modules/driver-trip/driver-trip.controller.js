import { asyncHandler } from '#shared/utils/async-handler';

import { departDriverTripService } from './driver-trip.service.js';

export const departDriverTripController = asyncHandler(async (req, res) => {
  const data = await departDriverTripService(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dipickup',
    data,
  });
});
