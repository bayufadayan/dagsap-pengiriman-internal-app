import { asyncHandler } from '#utils/asyncHandler';
import { createShipmentSchema } from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByCodeService
} from '#services/shipment.service';

export const createShipment = asyncHandler(async (req, res) => {
  const validatedData = createShipmentSchema.parse(req.body);
  const creatorUserId = req.user.id;
  const result = await createShipmentService(creatorUserId, validatedData);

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
