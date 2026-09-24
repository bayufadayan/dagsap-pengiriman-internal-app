import { asyncHandler } from '#shared/utils/async-handler';

import {
  getLocationByIdService,
  getLocationsService,
} from './location.service.js';

export const getLocationsController = asyncHandler(async (req, res) => {
  const result = await getLocationsService(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar lokasi berhasil diambil',
    data: result,
  });
});

export const getLocationByIdController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  const location = await getLocationByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail lokasi berhasil diambil',
    data: location,
  });
});
