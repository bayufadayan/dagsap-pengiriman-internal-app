/* eslint-disable no-unused-vars */
import { asyncHandler } from '#utils/asyncHandler';
import {
  createShipmentSchema,
  getShipmentsQuerySchema,
  assignDriverSchema,
  updateStatusSchema,
  receiveShipmentSchema,
} from '#validations/shipment.validation';
import {
  createShipmentService,
  getAllShipmentsService,
  getShipmentByCodeService,
  getMyShipmentsService,
  getIncomingShipmentsService,
  getDriverTasksService,
  assignDriverService,
  updateShipmentStatusService,
  receiveShipmentService,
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
  const validatedQuery = getShipmentsQuerySchema.parse(req.query);

  const result = await getAllShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar resi berhasil diambil',
    data: result,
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

export const getIncomingShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const shipments = await getIncomingShipmentsService(userId);

  return res.status(200).json({
    success: true,
    message: 'Daftar penerimaan saya berhasil diambil',
    data: shipments,
  });
});

export const getDriverTasks = asyncHandler(async (req, res) => {
  const driverId = req.user.id;
  const tasks = await getDriverTasksService(driverId);

  return res.status(200).json({
    success: true,
    message: 'Daftar tugas driver berhasil diambil',
    data: tasks,
  });
});

export const assignDriver = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const assignerId = req.user.id;
  const validatedData = assignDriverSchema.parse(req.body);

  const result = await assignDriverService(id, assignerId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Driver berhasil ditugaskan',
    data: result,
  });
});

export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const actorId = req.user.id;
  const validatedData = updateStatusSchema.parse(req.body);

  const result = await updateShipmentStatusService(id, actorId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Status pengiriman berhasil diperbarui',
    data: result,
  });
});

export const receiveShipment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const receiverId = req.user.id;
  const validatedData = receiveShipmentSchema.parse(req.body);

  const result = await receiveShipmentService(id, receiverId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Barang berhasil dikonfirmasi diterima',
    data: result,
  });
});
