import { asyncHandler } from '#utils/asyncHandler';
import { searchLocationsService } from '#services/location.service';

export const searchLocations = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const searchQuery = q || '';

  const locations = await searchLocationsService(searchQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian lokasi berhasil diambil',
    data: locations,
  });
});
