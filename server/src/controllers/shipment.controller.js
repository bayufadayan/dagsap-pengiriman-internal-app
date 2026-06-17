import { asyncHandler } from '#utils/asyncHandler';
import {
  shipmentIdParamSchema,
  shipmentQuerySchema,
  searchShipmentQuerySchema,
  updateShipmentSchema,
} from '#validations/shipment.validation';
import {
  searchShipmentsService,
  getAllShipmentsService,
  getShipmentByIdService,
  updateShipmentByIdService,
  deleteShipmentByIdService,
} from '#services/shipment.service';

export const searchShipments = asyncHandler(async (req, res) => {
  const validatedQuery = searchShipmentQuerySchema.parse(req.query);

  const shipments = await searchShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian shipment berhasil diambil',
    data: shipments,
  });
});

export const getAllShipments = asyncHandler(async (req, res) => {
  const validatedQuery = shipmentQuerySchema.parse(req.query);

  const result = await getAllShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment berhasil diambil',
    data: result,
  });
});

export const getShipmentById = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  const shipment = await getShipmentByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail shipment berhasil diambil',
    data: shipment,
  });
});

export const updateShipmentById = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = updateShipmentSchema.parse(req.body);

  const shipment = await updateShipmentByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil diperbarui',
    data: shipment,
  });
});

export const deleteShipmentById = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  await deleteShipmentByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil dihapus permanen',
    data: null,
  });
});
