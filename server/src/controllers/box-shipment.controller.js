import { asyncHandler } from '#utils/async-handler';
import {
  boxShipmentIdParamSchema,
  boxShipmentBoxIdParamSchema,
  boxShipmentShipmentIdParamSchema,
  boxShipmentByBoxQuerySchema,
  boxShipmentByShipmentQuerySchema,
  boxShipmentQuerySchema,
  searchBoxShipmentQuerySchema,
  updateBoxShipmentSchema,
} from '#validations/box-shipment.validation';
import {
  searchBoxShipmentsService,
  getAllBoxShipmentsService,
  getBoxShipmentsByBoxService,
  getBoxShipmentsByShipmentService,
  getBoxShipmentByIdService,
  updateBoxShipmentByIdService,
  deleteBoxShipmentByIdService,
} from '#services/box-shipment.service';

export const searchBoxShipments = asyncHandler(async (req, res) => {
  const validatedQuery = searchBoxShipmentQuerySchema.parse(req.query);

  const boxShipments = await searchBoxShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian box shipment berhasil diambil',
    data: boxShipments,
  });
});

export const getAllBoxShipments = asyncHandler(async (req, res) => {
  const validatedQuery = boxShipmentQuerySchema.parse(req.query);

  const result = await getAllBoxShipmentsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar box shipment berhasil diambil',
    data: result,
  });
});

export const getBoxShipmentsByBox = asyncHandler(async (req, res) => {
  const { boxId } = boxShipmentBoxIdParamSchema.parse(req.params);
  const validatedQuery = boxShipmentByBoxQuerySchema.parse(req.query);

  const result = await getBoxShipmentsByBoxService(boxId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Histori shipment berdasarkan box berhasil diambil',
    data: result,
  });
});

export const getBoxShipmentsByShipment = asyncHandler(async (req, res) => {
  const { shipmentId } = boxShipmentShipmentIdParamSchema.parse(req.params);
  const validatedQuery = boxShipmentByShipmentQuerySchema.parse(req.query);

  const result = await getBoxShipmentsByShipmentService(shipmentId, validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Histori box berdasarkan shipment berhasil diambil',
    data: result,
  });
});

export const getBoxShipmentById = asyncHandler(async (req, res) => {
  const { id } = boxShipmentIdParamSchema.parse(req.params);

  const boxShipment = await getBoxShipmentByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail box shipment berhasil diambil',
    data: boxShipment,
  });
});

export const updateBoxShipmentById = asyncHandler(async (req, res) => {
  const { id } = boxShipmentIdParamSchema.parse(req.params);
  const validatedData = updateBoxShipmentSchema.parse(req.body);

  const boxShipment = await updateBoxShipmentByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Box shipment berhasil diperbarui',
    data: boxShipment,
  });
});

export const deleteBoxShipmentById = asyncHandler(async (req, res) => {
  const { id } = boxShipmentIdParamSchema.parse(req.params);

  await deleteBoxShipmentByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Box shipment berhasil dihapus permanen',
    data: null,
  });
});
