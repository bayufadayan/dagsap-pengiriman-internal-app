import { asyncHandler } from '#shared/utils/async-handler';

import { getLocationsService } from './location.service.js';

export const getLocationsController = asyncHandler(async (req, res) => {
  const result = await getLocationsService(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar lokasi berhasil diambil',
    data: result,
  });
});
