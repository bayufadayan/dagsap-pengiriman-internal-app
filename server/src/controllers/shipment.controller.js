/* eslint-disable no-unused-vars */
import { asyncHandler } from '#utils/asyncHandler';
import { createShipmentSchema } from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByCodeService,
  getMyShipmentsService,
} from '#services/shipment.service';

export const createShipment = asyncHandler(async (req, res) => {
  let parsedPayload;
  try {
    parsedPayload = JSON.parse(req.body.payload);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Format payload tidak valid. Pastikan formatnya JSON string.',
    });
  }

  const validatedData = createShipmentSchema.parse(parsedPayload);
  const creatorUserId = req.user.id;
  const files = req.files;

  const result = await createShipmentService(creatorUserId, validatedData, files);

  return res.status(201).json({
    success: true,
    message: 'Resi pengiriman berhasil dibuat',
    data: result,
  });
});

export const getAllShipments = asyncHandler(async (req, res) => {
  const shipments = await getAllShipmentsService();

  return res.status(200).json({
    success: true,
    message: 'Daftar resi berhasil diambil',
    data: shipments,
  });
});

export const getShipmentByCode = asyncHandler(async (req, res) => {
  const { code } = req.params;
  const shipment = await getShipmentByCodeService(code);

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Data resi tidak ditemukan',
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Detail resi berhasil diambil',
    data: shipment,
  });
});

export const getMyShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const shipments = await getMyShipmentsService(userId);

  return res.status(200).json({
    success: true,
    message: 'Riwayat pengiriman saya berhasil diambil',
    data: shipments,
  });
});
