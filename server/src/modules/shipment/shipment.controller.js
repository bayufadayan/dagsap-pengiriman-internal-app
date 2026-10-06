import { OPERATION_MODE } from '#shared/constants/enum.constants';
import { AppError } from '#shared/errors/app.error';
import { asyncHandler } from '#shared/utils/async-handler';

import {
  cancelShipmentService,
  confirmShipmentReceivedService,
  createShipmentPicLessService,
  createShipmentStandardService,
  forceConfirmShipmentReceivedService,
  getIncomingShipmentsService,
  getMyShipmentsService,
  getShipmentBoxQueueService,
  getShipmentDetailByIdService,
  getShipmentDetailForViewByIdService,
  getShipmentOperationModeService,
  getShipmentTrackingByCodeService,
} from './shipment.service.js';

export const getMyShipmentsController = asyncHandler(async (req, res) => {
  const data = await getMyShipmentsService(req.user.id, req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment saya berhasil diambil',
    data,
  });
});

export const getIncomingShipmentsController = asyncHandler(async (req, res) => {
  const data = await getIncomingShipmentsService(req.user.id, req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment masuk berhasil diambil',
    data,
  });
});

export const createShipmentController = asyncHandler(async (req, res) => {
  const payload = req.validatedBody;
  const userId = req.user.id;

  const operationMode = await getShipmentOperationModeService(payload.origin_location_id);

  let shipment;

  if (operationMode === OPERATION_MODE.STANDARD) {
    shipment = await createShipmentStandardService(userId, payload);
  } else if (operationMode === OPERATION_MODE.PIC_LESS) {
    shipment = await createShipmentPicLessService(userId, payload);
  } else {
    throw new AppError('Alur lokasi asal tidak dikenal', 400);
  }

  return res.status(201).json({
    success: true,
    message: 'Shipment berhasil dibuat',
    data: shipment,
  });
});

export const getShipmentDetailController = asyncHandler(async (req, res) => {
  const shipment = await getShipmentDetailByIdService(req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Detail pengiriman berhasil diambil',
    data: shipment,
  });
});

export const getShipmentDetailForViewController = asyncHandler(async (req, res) => {
  const shipment = await getShipmentDetailForViewByIdService(req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Detail pengiriman berhasil diambil dengan format view.',
    data: shipment,
  });
});

export const confirmShipmentReceivedController = asyncHandler(async (req, res) => {
  const data = await confirmShipmentReceivedService(req.validatedParams.id, req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dikonfirmasi',
    data,
  });
});

export const cancelShipmentController = asyncHandler(async (req, res) => {
  const data = await cancelShipmentService(req.validatedParams.id, req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dibatalkan',
    data,
  });
});

export const getShipmentTrackingByCodeController = asyncHandler(async (req, res) => {
  const data = await getShipmentTrackingByCodeService(req.validatedParams.code);

  return res.status(200).json({
    success: true,
    message: 'Tracking pengiriman berhasil diambil',
    data,
  });
});

export const forceConfirmShipmentReceivedController = asyncHandler(async (req, res) => {
  const data = await forceConfirmShipmentReceivedService(
    req.validatedParams.id,
    req.user.id,
    req.validatedBody
  );

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dikonfirmasi secara manual',
    data,
  });
});

export const getShipmentBoxQueueController = asyncHandler(async (req, res) => {
  const data = await getShipmentBoxQueueService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Antrean shipment box berhasil diambil',
    data,
  });
});
