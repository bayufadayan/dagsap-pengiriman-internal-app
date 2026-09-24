import { asyncHandler } from '#shared/utils/async-handler';

import {
  createLocationService,
  deleteLocationService,
  getLocationByIdService,
  getLocationsService,
  updateLocationService,
} from './location.service.js';

export const createLocationController = asyncHandler(async (req, res) => {
  const {
    name,
    code,
    type,
    operation_mode,
    pickup_method,
    address,
    phone,
    is_active,
  } = req.validatedBody;

  const location = await createLocationService({
    name,
    code,
    type,
    operationMode: operation_mode,
    pickupMethod: pickup_method,
    address,
    phone,
    isActive: is_active,
  });

  return res.status(201).json({
    success: true,
    message: 'Lokasi berhasil dibuat',
    data: location,
  });
});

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

export const updateLocationController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  const location = await updateLocationService(id, req.validatedBody);

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil diperbarui',
    data: location,
  });
});

export const deleteLocationController = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;

  await deleteLocationService(id);

  return res.status(200).json({
    success: true,
    message: 'Lokasi berhasil dihapus',
    data: null,
  });
});
