import { asyncHandler } from '#utils/asyncHandler';
import {
  driverTripIdParamSchema,
  driverTripQuerySchema,
  searchDriverTripQuerySchema,
  updateDriverTripSchema,
} from '#validations/driver-trip.validation';
import {
  searchDriverTripsService,
  getAllDriverTripsService,
  getDriverTripByIdService,
  updateDriverTripByIdService,
  deleteDriverTripByIdService,
} from '#services/driver-trip.service';

export const searchDriverTrips = asyncHandler(async (req, res) => {
  const validatedQuery = searchDriverTripQuerySchema.parse(req.query);

  const driverTrips = await searchDriverTripsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian trip driver berhasil diambil',
    data: driverTrips,
  });
});

export const getAllDriverTrips = asyncHandler(async (req, res) => {
  const validatedQuery = driverTripQuerySchema.parse(req.query);

  const result = await getAllDriverTripsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar trip driver berhasil diambil',
    data: result,
  });
});

export const getDriverTripById = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);

  const driverTrip = await getDriverTripByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail trip driver berhasil diambil',
    data: driverTrip,
  });
});

export const updateDriverTripById = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = updateDriverTripSchema.parse(req.body);

  const driverTrip = await updateDriverTripByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Trip driver berhasil diperbarui',
    data: driverTrip,
  });
});

export const deleteDriverTripById = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);

  await deleteDriverTripByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Trip driver berhasil dihapus permanen',
    data: null,
  });
});
