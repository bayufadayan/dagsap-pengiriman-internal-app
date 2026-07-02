import { asyncHandler } from '#utils/asyncHandler';
import {
  shipmentIdParamSchema,
  shipmentQuerySchema,
  searchShipmentQuerySchema,
  createShipmentSchema,
  confirmShipmentReceivedSchema,
  updateShipmentSchema,
  cancelShipmentSchema,
  createReturnShipmentSchema,
  createComplaintSchema,
  createDeliveryProofSchema,
} from '#validations/shipment.validation';
import {
  searchShipmentsService,
  getAllShipmentsService,
  createShipmentStandardService,
  createShipmentPicLessService,
  getShipmentByIdService,
  getShipmentDetailByIdService,
  getShipmentTrackingByIdService,
  confirmShipmentReceivedService,
  updateShipmentByIdService,
  deleteShipmentByIdService,
  cancelShipmentService,
  createReturnShipmentService,
  getReturnShipmentsService,
  createComplaintService,
  createDeliveryProofService,
  getDeliveryProofsByShipmentService,
  getMyShipmentsService,
  getMyIncomingShipmentsService,
} from '#services/shipment.service';
import { locationFlowTypeCheckService } from '#services/location.service';
import { LOCATION_FLOW_TYPE } from '#constants/enums.constants';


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

export const createShipment = asyncHandler(async (req, res) => {
  const validatedData = createShipmentSchema.parse(req.body);
  const userId = req.user.id;
  const locationFlowType = await locationFlowTypeCheckService(validatedData.origin_location_id);

  let shipment;
  console.log('locationFlowType', locationFlowType);

  if (locationFlowType === LOCATION_FLOW_TYPE.STANDARD) {
    shipment = await createShipmentStandardService(userId, validatedData);
  } else if (locationFlowType === LOCATION_FLOW_TYPE.PIC_LESS) {
    shipment = await createShipmentPicLessService(userId, validatedData);
  }

  return res.status(201).json({
    success: true,
    message: 'Shipment berhasil dibuat',
    data: shipment,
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

export const getShipmentDetailById = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  const shipment = await getShipmentDetailByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail lengkap shipment berhasil diambil',
    data: shipment,
  });
});

export const getShipmentTrackingById = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  const timeline = await getShipmentTrackingByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Timeline shipment berhasil diambil',
    data: timeline,
  });
});

export const confirmShipmentReceived = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = confirmShipmentReceivedSchema.parse(req.body);
  const userId = req.user.id;

  const shipment = await confirmShipmentReceivedService(id, userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil dikonfirmasi diterima',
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

export const cancelShipment = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = cancelShipmentSchema.parse(req.body);
  const userId = req.user.id;

  const shipment = await cancelShipmentService(id, userId, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Shipment berhasil dibatalkan',
    data: shipment,
  });
});

export const createReturnShipment = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = createReturnShipmentSchema.parse(req.body);
  const userId = req.user.id;

  const returnShipment = await createReturnShipmentService(id, userId, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Return shipment berhasil dibuat',
    data: returnShipment,
  });
});

export const getReturnShipments = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  const returns = await getReturnShipmentsService(id);

  return res.status(200).json({
    success: true,
    message: 'Daftar return shipment berhasil diambil',
    data: returns,
  });
});

export const createComplaint = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = createComplaintSchema.parse(req.body);
  const userId = req.user.id;

  const complaint = await createComplaintService(id, userId, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Komplain berhasil dibuat',
    data: complaint,
  });
});

export const createDeliveryProof = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);
  const validatedData = createDeliveryProofSchema.parse(req.body);
  const userId = req.user.id;

  const deliveryProof = await createDeliveryProofService(id, userId, validatedData);

  return res.status(201).json({
    success: true,
    message: 'Bukti pengiriman berhasil disimpan',
    data: deliveryProof,
  });
});

export const getDeliveryProofsByShipment = asyncHandler(async (req, res) => {
  const { id } = shipmentIdParamSchema.parse(req.params);

  const deliveryProofs = await getDeliveryProofsByShipmentService(id);

  return res.status(200).json({
    success: true,
    message: 'Daftar bukti pengiriman berhasil diambil',
    data: deliveryProofs,
  });
});

export const getMyShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedQuery = shipmentQuerySchema.parse(req.query);

  const result = await getMyShipmentsService(userId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment saya berhasil diambil',
    data: result,
  });
});

export const getMyIncomingShipments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const validatedQuery = shipmentQuerySchema.parse(req.query);

  const result = await getMyIncomingShipmentsService(userId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar shipment saya berhasil diambil',
    data: result,
  });
});
