
import { asyncHandler } from '#utils/asyncHandler';
import {
  createShipmentSchema,
  getShipmentsQuerySchema,
  updateShipmentByIdSchema,
  assignDriverSchema,
  cancelShipmentSchema,
  shipmentCodeParamSchema,
  confirmReceiveParamSchema,
  confirmReceiveSchema,
} from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByIdService,
  updateShipmentService,
  deleteShipmentService,
  getMyShipmentsService,
  getIncomingShipmentsService,
  getShipmentByCodeService,
  assignDriverService,
  cancelShipmentService,
  confirmReceiveShipmentService,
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

export const getMyShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedQuery = getShipmentsQuerySchema.parse(req.query);

  const result = await getMyShipmentsService(userId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar pengiriman saya berhasil diambil',
    data: result,
  });
});

export const getIncomingShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedQuery = getShipmentsQuerySchema.parse(req.query);

  const result = await getIncomingShipmentsService(userId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar pengiriman masuk berhasil diambil',
    data: result,
  });
});

export const getShipmentByCode = asyncHandler(async (req, res) => {
  const { code } = shipmentCodeParamSchema.parse(req.params);

  const shipment = await getShipmentByCodeService(code);

  return res.status(200).json({
    success: true,
    message: 'Detail pengiriman berhasil diambil',
    data: shipment,
  });
});

export const assignDriver = asyncHandler(async (req, res) => {
  const shipmentId = req.params.id;
  const actorId = req.user.id;
  const validatedPayload = assignDriverSchema.parse(req.body);

  const shipment = await assignDriverService(
    shipmentId,
    validatedPayload,
    actorId
  );

  return res.status(200).json({
    success: true,
    message: 'Driver berhasil ditugaskan',
    data: shipment,
  });
});

export const cancelShipment = asyncHandler(async (req, res) => {
  const shipmentId = req.params.id;
  const actor = req.user;
  const validatedPayload = cancelShipmentSchema.parse(req.body);

  const shipment = await cancelShipmentService(
    shipmentId,
    validatedPayload,
    actor
  );

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dibatalkan',
    data: shipment,
  });
});

export const confirmReceiveShipment = asyncHandler(async (req, res) => {
  const { recipientId } = confirmReceiveParamSchema.parse(req.params);
  const validatedPayload = confirmReceiveSchema.parse(req.body || {});

  const shipment = await confirmReceiveShipmentService(
    recipientId,
    req.user,
    validatedPayload
  );

  return res.status(200).json({
    success: true,
    message: 'Penerimaan barang berhasil dikonfirmasi',
    data: shipment,
  });
});

