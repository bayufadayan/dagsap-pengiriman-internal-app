import {
  createLocationService,
  deleteLocationService,
  getAllLocationsService,
  getLocationByIdService,
  getPicLocationService,
  getShipmentUnboxedByLocationIdService,
  locationFlowTypeCheckService,
  searchLocationsService,
  updateLocationService,
  updatePicLocationService,
} from '#services/location.service';
import { asyncHandler } from '#utils/async-handler';
import {
  createLocationSchema,
  locationIdParamSchema,
  locationQuerySchema,
  searchLocationQuerySchema,
  updateLocationSchema,
  updatePicLocationSchema,
} from '#validations/location.validation';

export const searchLocations = asyncHandler(async (req, res) => {
  const { q, exclude } = searchLocationQuerySchema.parse(req.query);

  const locations = await searchLocationsService(q, exclude);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian lokasi berhasil diambil',
    data: locations,
  });
});

export const getAllLocations = asyncHandler(async (req, res) => {
  const validatedQuery = locationQuerySchema.parse(req.query);

  const result = await getAllLocationsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar lokasi berhasil diambil',
    data: result,
  });
});

export const getLocationById = asyncHandler(async (req, res) => {
  const { id } = locationIdParamSchema.parse(req.params);

  const location = await getLocationByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail lokasi berhasil diambil',
    data: location,
  });
});

export const getLocationFlowTypeById = asyncHandler(async (req, res) => {
  const { id } = locationIdParamSchema.parse(req.params);

  const flowType = await locationFlowTypeCheckService(id);

  return res.status(200).json({
    success: true,
    message: 'Tipe alur lokasi berhasil diambil',
    data: flowType,
  });
});

export const getShipmentUnboxedByLocationId = asyncHandler(async (req, res) => {
  const { id } = locationIdParamSchema.parse(req.params);

  const shipments = await getShipmentUnboxedByLocationIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Daftar Shipment unbox berdasarkan lokasi berhasil',
    data: shipments,
  });
});

export const createLocation = asyncHandler(async (req, res) => {
  const validatedData = createLocationSchema.parse(req.body);

  const location = await createLocationService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'Lokasi berhasil dibuat',
    data: location,
  });
});

export const updateLocation = asyncHandler(async (req, res) => {
  const { id } = locationIdParamSchema.parse(req.params);
  const validatedData = updateLocationSchema.parse(req.body);

  const location = await updateLocationService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil diperbarui',
    data: location,
  });
});

export const getCurrentPicLocation = asyncHandler(async (req, res) => {
  const location = await getPicLocationService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Lokasi PIC berhasil diambil',
    data: location,
  });
});

export const updateCurrentPicLocation = asyncHandler(async (req, res) => {
  const validatedData = updatePicLocationSchema.parse(req.body);
  const location = await updatePicLocationService(req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Lokasi PIC berhasil diperbarui',
    data: location,
  });
});

export const deleteLocation = asyncHandler(async (req, res) => {
  const { id } = locationIdParamSchema.parse(req.params);

  await deleteLocationService(id);

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil dinonaktifkan',
    data: null,
  });
});
