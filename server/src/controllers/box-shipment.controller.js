import { asyncHandler } from '#utils/asyncHandler';
import {
  boxShipmentIdParamSchema,
  boxShipmentQuerySchema,
  searchBoxShipmentQuerySchema,
  updateBoxShipmentSchema,
} from '#validations/box-shipment.validation';
import {
  searchBoxShipmentsService,
  getAllBoxShipmentsService,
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
