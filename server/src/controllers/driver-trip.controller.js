import { LOCATION_FLOW_TYPE } from '#constants/enums.constants';
import {
  arriveAndCompleteDriverTripService,
  arriveDriverTripPicLessService,
  arriveDriverTripService,
  completeDriverTripService,
  createDriverTripPicLessService,
  createDriverTripService,
  deleteDriverTripByIdService,
  departDriverTripService,
  getAllDriverTripsService,
  getDriverTripArrivalProofService,
  getDriverTripByIdService,
  getDriverTripShipmentsService,
  searchDriverTripsService,
  unloadDriverTripService,
  updateDriverTripByIdService,
} from '#services/driver-trip.service';
import { locationFlowTypeCheckService } from '#services/location.service';
import {
  requestPickupCancellationService,
  reviewPickupCancellationService,
} from '#services/pickup-cancellation.service';
import { asyncHandler } from '#utils/async-handler';
import {
  arriveDriverTripSchema,
  completeDriverTripSchema,
  createDriverTripSchema,
  departDriverTripSchema,
  driverTripIdParamSchema,
  driverTripQuerySchema,
  pickupCancellationRequestIdParamSchema,
  requestPickupCancellationSchema,
  reviewPickupCancellationSchema,
  searchDriverTripQuerySchema,
  unloadDriverTripSchema,
  updateDriverTripSchema,
} from '#validations/driver-trip.validation';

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

export const createDriverTrip = asyncHandler(async (req, res) => {
  const validatedData = createDriverTripSchema.parse(req.body);
  const flowType = await locationFlowTypeCheckService(validatedData.from_location_id);

  const cleanValidatedData = { ...validatedData };

  // if (flowType !== LOCATION_FLOW_TYPE.PIC_LESS) {
  //   delete cleanValidatedData.shipments;
  // }

  const driverTrip =
    flowType === LOCATION_FLOW_TYPE.PIC_LESS
      ? await createDriverTripPicLessService(req.user, cleanValidatedData)
      : await createDriverTripService(req.user, cleanValidatedData);

  return res.status(201).json({
    success: true,
    message: 'Trip driver berhasil dibuat',
    data: driverTrip,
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

export const departDriverTrip = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = departDriverTripSchema.parse(req.body ?? {});

  const result = await departDriverTripService(id, req.user, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Trip driver berhasil diberangkatkan',
    data: result,
  });
});

export const arriveDriverTrip = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = arriveDriverTripSchema.parse(req.body ?? {});

  const driverTripsData = await getDriverTripByIdService(id);
  const destiationLocationId = driverTripsData.to_location_id;
  const flowType = await locationFlowTypeCheckService(destiationLocationId);

  let result;

  if (flowType === LOCATION_FLOW_TYPE.PIC_LESS) {
    result = await arriveDriverTripPicLessService(id, req.user, validatedData);
  } else if (validatedData.complete_trip) {
    result = await arriveAndCompleteDriverTripService(id, req.user, validatedData);
  } else {
    result = await arriveDriverTripService(id, req.user, validatedData);
  }

  return res.status(200).json({
    success: true,
    message: validatedData.complete_trip
      ? 'Trip driver berhasil ditandai sampai dan diselesaikan'
      : 'Trip driver berhasil ditandai sampai lokasi tujuan',
    data: result,
  });
});

export const unloadDriverTrip = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = unloadDriverTripSchema.parse(req.body ?? {});

  const result = await unloadDriverTripService(id, req.user, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil dikeluarkan dari box',
    data: result,
  });
});

export const completeDriverTrip = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = completeDriverTripSchema.parse(req.body ?? {});

  const result = await completeDriverTripService(id, req.user, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Trip driver berhasil diselesaikan',
    data: result,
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

export const getDriverTripShipments = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);

  const result = await getDriverTripShipmentsService(id);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment dalam trip driver berhasil diambil',
    data: result,
  });
});

export const getDriverTripArrivalProof = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const result = await getDriverTripArrivalProofService(id, req.user);

  return res.status(200).json({
    success: true,
    message: result
      ? 'Bukti foto sampai trip driver berhasil diambil'
      : 'Bukti foto sampai trip driver belum tersedia',
    data: result,
  });
});

export const requestPickupCancellation = asyncHandler(async (req, res) => {
  const { id } = driverTripIdParamSchema.parse(req.params);
  const validatedData = requestPickupCancellationSchema.parse(req.body);
  const result = await requestPickupCancellationService(id, req.user, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Pengajuan pembatalan pickup berhasil dikirim ke PIC',
    data: result,
  });
});

export const reviewPickupCancellation = asyncHandler(async (req, res) => {
  const { requestId } = pickupCancellationRequestIdParamSchema.parse(req.params);
  const validatedData = reviewPickupCancellationSchema.parse(req.body);
  const result = await reviewPickupCancellationService(requestId, req.user, validatedData);

  return res.status(200).json({
    success: true,
    message:
      validatedData.decision === 'approved'
        ? 'Pembatalan pickup disetujui dan box siap ditugaskan kembali'
        : 'Pengajuan pembatalan pickup ditolak',
    data: result,
  });
});
