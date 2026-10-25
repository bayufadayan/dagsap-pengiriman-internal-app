import { asyncHandler } from '#shared/utils/async-handler';

import {
  arriveDriverTripService,
  createManualPickupService,
  departDriverTripService,
  executiveDeliverService,
  executivePickupExistingService,
  executivePickupNewService,
  getDriverTripHistoryService,
  getExecutiveLocationsService,
  getManualPickupOptionsService,
} from './driver-trip.service.js';

export const getDriverTripHistoryController = asyncHandler(async (req, res) => {
  const data = await getDriverTripHistoryService(req.user.id, req.validatedQuery);
  return res
    .status(200)
    .json({ success: true, message: 'Riwayat trip berhasil diambil', data });
});

export const getExecutiveLocationsController = asyncHandler(async (req, res) => {
  const data = await getExecutiveLocationsService(req.user, req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar lokasi driver executive berhasil diambil',
    data,
  });
});

export const getManualPickupOptionsController = asyncHandler(async (req, res) => {
  const data = await getManualPickupOptionsService(req.user);

  return res.status(200).json({
    success: true,
    data,
  });
});

export const createManualPickupController = asyncHandler(async (req, res) => {
  const data = await createManualPickupService(req.user, req.validatedBody);

  return res.status(201).json({
    success: true,
    message: 'Pickup manual berhasil dibuat',
    data,
  });
});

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

export const executivePickupExistingController = asyncHandler(async (req, res) => {
  const data = await executivePickupExistingService({
    authUser: req.user,
    payload: req.validatedBody,
    files: req.files,
  });

  return res.status(201).json({
    success: true,
    message: 'Kiriman berhasil diambil oleh driver executive',
    data,
  });
});

export const executivePickupNewController = asyncHandler(async (req, res) => {
  const data = await executivePickupNewService({
    authUser: req.user,
    payload: req.validatedBody,
    files: req.files,
  });

  return res.status(201).json({
    success: true,
    message: 'Kiriman executive berhasil dibuat dan diambil',
    data,
  });
});

export const executiveDeliverController = asyncHandler(async (req, res) => {
  const data = await executiveDeliverService({
    authUser: req.user,
    tripId: req.validatedParams.id,
    payload: req.validatedBody,
    files: req.files,
  });

  return res.status(200).json({
    success: true,
    message: 'Kiriman executive berhasil diselesaikan',
    data,
  });
});
