import { asyncHandler } from '#utils/asyncHandler';
import { getAvailableDriversService } from '#services/driver.service';

export const getAvailableDrivers = asyncHandler(async (req, res) => {
  const drivers = await getAvailableDriversService();

  return res.status(200).json({
    success: true,
    message: 'Daftar driver tersedia berhasil diambil',
    data: drivers,
  });
});
