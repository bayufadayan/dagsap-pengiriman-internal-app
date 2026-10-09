import { asyncHandler } from '#shared/utils/async-handler';

import { arriveDriverTripService, departDriverTripService } from './driver-trip.service.js';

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

export const arriveDriverTripController = asyncHandler(async (req, res) => {
  const data = await arriveDriverTripService({
    authUser: req.user,
    tripId: req.validatedParams.id,
    payload: req.validatedBody,
    files: req.files,
  });

  return res.status(200).json({
    success: true,
    message: 'Box berhasil sampai di lokasi tujuan',
    data,
  });
});
