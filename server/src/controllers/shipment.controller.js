import { asyncHandler } from '#utils/asyncHandler';
import {
  createShipmentSchema,
  getShipmentsQuerySchema,
  updateShipmentByIdSchema,
} from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByIdService,
  updateShipmentService,
  deleteShipmentService,
} from '#services/shipment.service';

export const createShipment = asyncHandler(async (req, res) => {
  const creatorUserId = req.user.id;
  const validatedPayload = createShipmentSchema.parse(req.body);
  const shipment = await createShipmentService(creatorUserId, validatedPayload);

  return res.status(201).json({
    success: true,
    message: 'Pengiriman berhasil dibuat',
    data: shipment,
  });
});

export const getAllShipments = asyncHandler(async (req, res) => {
  const validatedQuery = getShipmentsQuerySchema.parse(req.query);
  const result = await getAllShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar pengiriman berhasil diambil',
    data: result,
  });
});

export const getShipmentById = asyncHandler(async (req, res) => {
  const shipmentId = req.params.id;
  const shipment = await getShipmentByIdService(shipmentId);

  return res.status(200).json({
    success: true,
    message: 'Detail pengiriman berhasil diambil',
    data: shipment,
  });
});

export const updateShipment = asyncHandler(async (req, res) => {
  const shipmentId = req.params.id;
  const actorId = req.user.id;
  const validatedPayload = updateShipmentByIdSchema.parse(req.body);

  const updatedShipment = await updateShipmentService(
    shipmentId,
    validatedPayload,
    actorId
  );

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil diperbarui',
    data: updatedShipment,
  });
});

export const deleteShipment = asyncHandler(async (req, res) => {
  const shipmentId = req.params.id;
  const actorId = req.user.id;
  await deleteShipmentService(shipmentId, actorId);

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dihapus',
    data: null,
  });
});
