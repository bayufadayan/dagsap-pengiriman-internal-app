import { asyncHandler } from '#shared/utils/async-handler';

import {
  acceptCourierShipmentService,
  deliverCourierShipmentService,
  getCourierManualTakeOptionsService,
  getCourierOptionsService,
  manualTakeCourierShipmentsService,
  startCourierShipmentDeliveryService,
} from './courier.service.js';

export const getCourierOptionsController = asyncHandler(async (req, res) => {
  const data = await getCourierOptionsService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Daftar kurir berhasil diambil',
    data,
  });
});

export const acceptCourierShipmentController = asyncHandler(async (req, res) => {
  const data = await acceptCourierShipmentService(req.user.id, req.validatedParams.id);

  return res.status(200).json({
    success: true,
    message: 'Kiriman berhasil diterima oleh kurir',
    data,
  });
});

export const startCourierShipmentDeliveryController = asyncHandler(async (req, res) => {
  const data = await startCourierShipmentDeliveryService(
    req.user.id,
    req.validatedParams.id
  );

  return res.status(200).json({
    success: true,
    message: 'Pengantaran kiriman berhasil dimulai',
    data,
  });
});

export const deliverCourierShipmentController = asyncHandler(async (req, res) => {
  const data = await deliverCourierShipmentService({
    courierId: req.user.id,
    shipmentId: req.validatedParams.id,
    payload: req.validatedBody,
    files: req.files,
  });

  return res.status(200).json({
    success: true,
    message: 'Kiriman berhasil diserahkan kepada penerima',
    data,
  });
});

export const getCourierManualTakeOptionsController = asyncHandler(async (req, res) => {
  const data = await getCourierManualTakeOptionsService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Daftar kiriman yang dapat diambil berhasil diambil',
    data,
  });
});

export const manualTakeCourierShipmentsController = asyncHandler(async (req, res) => {
  const data = await manualTakeCourierShipmentsService(req.user.id, req.validatedBody);

  return res.status(200).json({
    success: true,
    message: `${data.accepted_count} kiriman berhasil diambil`,
    data,
  });
});
