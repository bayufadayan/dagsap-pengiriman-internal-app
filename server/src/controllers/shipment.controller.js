import { asyncHandler } from '#utils/asyncHandler';
import {
  createShipmentSchema,
  getShipmentsQuerySchema,
  assignDriverSchema,
  cancelShipmentSchema,
  confirmReceiveSchema,
} from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByIdService,
  getShipmentByCodeService,
  getMyShipmentsService,
  getIncomingShipmentsService,
  assignDriverService,
  cancelShipmentService,
  confirmReceiveService,
} from '#services/shipment.service';

// POST /api/shipments — User, Admin
export const createShipment = asyncHandler(async (req, res) => {
  let parsedPayload;
  try {
    parsedPayload = JSON.parse(req.body.payload);
  } catch {
    return res.status(400).json({
      success: false,
      message: 'Format payload tidak valid. Pastikan formatnya JSON string.',
      data: null,
    });
  }

  const validatedData = createShipmentSchema.parse(parsedPayload);
  const result = await createShipmentService(req.user.id, validatedData, req.files);

  return res.status(201).json({
    success: true,
    message: 'Resi pengiriman berhasil dibuat',
    data: result,
  });
});

// GET /api/shipments — Admin only
export const getAllShipments = asyncHandler(async (req, res) => {
  const validatedQuery = getShipmentsQuerySchema.parse(req.query);
  const result = await getAllShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar resi berhasil diambil',
    data: result,
  });
});

// GET /api/shipments/my — User, Admin
export const getMyShipments = asyncHandler(async (req, res) => {
  const shipments = await getMyShipmentsService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Riwayat pengiriman saya berhasil diambil',
    data: shipments,
  });
});

// GET /api/shipments/incoming — User, Admin
export const getIncomingShipments = asyncHandler(async (req, res) => {
  const shipments = await getIncomingShipmentsService(req.user.id);

  return res.status(200).json({
    success: true,
    message: 'Daftar penerimaan saya berhasil diambil',
    data: shipments,
  });
});

// GET /api/shipments/track/:code — Login user (semua role)
export const getShipmentByCode = asyncHandler(async (req, res) => {
  const shipment = await getShipmentByCodeService(req.params.code);

  if (!shipment) {
    return res.status(404).json({
      success: false,
      message: 'Data resi tidak ditemukan',
      data: null,
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Detail resi berhasil diambil',
    data: shipment,
  });
});

// GET /api/shipments/:id — Admin only
export const getShipmentById = asyncHandler(async (req, res) => {
  const shipment = await getShipmentByIdService(req.params.id);

  return res.status(200).json({
    success: true,
    message: 'Detail shipment berhasil diambil',
    data: shipment,
  });
});

// PATCH /api/shipments/:id/assign-driver — Admin only
export const assignDriver = asyncHandler(async (req, res) => {
  const validatedData = assignDriverSchema.parse(req.body);
  const result = await assignDriverService(req.params.id, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Driver berhasil ditugaskan',
    data: result,
  });
});

// PATCH /api/shipments/:id/cancel — User, Admin
export const cancelShipment = asyncHandler(async (req, res) => {
  const validatedData = cancelShipmentSchema.parse(req.body);
  const result = await cancelShipmentService(req.params.id, req.user, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Pengiriman berhasil dibatalkan',
    data: result,
  });
});

// PATCH /api/shipments/incoming/:routeId/confirm-receive — User, Admin
export const confirmReceive = asyncHandler(async (req, res) => {
  const validatedData = confirmReceiveSchema.parse(req.body);
  const result = await confirmReceiveService(req.params.routeId, req.user.id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Barang berhasil dikonfirmasi diterima',
    data: result,
  });
});
