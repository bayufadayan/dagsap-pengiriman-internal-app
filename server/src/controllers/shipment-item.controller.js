import { asyncHandler } from '#utils/async-handler';
import {
  shipmentItemIdParamSchema,
  shipmentItemQuerySchema,
  searchShipmentItemQuerySchema,
  updateShipmentItemSchema,
} from '#validations/shipment-item.validation';
import {
  searchShipmentItemsService,
  getAllShipmentItemsService,
  getShipmentItemByIdService,
  updateShipmentItemByIdService,
  deleteShipmentItemByIdService,
} from '#services/shipment-item.service';

export const searchShipmentItems = asyncHandler(async (req, res) => {
  const validatedQuery = searchShipmentItemQuerySchema.parse(req.query);

  const shipmentItems = await searchShipmentItemsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian item shipment berhasil diambil',
    data: shipmentItems,
  });
});

export const getAllShipmentItems = asyncHandler(async (req, res) => {
  const validatedQuery = shipmentItemQuerySchema.parse(req.query);

  const result = await getAllShipmentItemsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar item shipment berhasil diambil',
    data: result,
  });
});

export const getShipmentItemById = asyncHandler(async (req, res) => {
  const { id } = shipmentItemIdParamSchema.parse(req.params);

  const shipmentItem = await getShipmentItemByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail item shipment berhasil diambil',
    data: shipmentItem,
  });
});

export const updateShipmentItemById = asyncHandler(async (req, res) => {
  const { id } = shipmentItemIdParamSchema.parse(req.params);
  const validatedData = updateShipmentItemSchema.parse(req.body);

  const shipmentItem = await updateShipmentItemByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Item shipment berhasil diperbarui',
    data: shipmentItem,
  });
});

export const deleteShipmentItemById = asyncHandler(async (req, res) => {
  const { id } = shipmentItemIdParamSchema.parse(req.params);

  await deleteShipmentItemByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Item shipment berhasil dihapus permanen',
    data: null,
  });
});
