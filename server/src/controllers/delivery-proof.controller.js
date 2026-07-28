import { asyncHandler } from '#utils/async-handler';
import {
  deliveryProofIdParamSchema,
  deliveryProofQuerySchema,
  searchDeliveryProofQuerySchema,
  updateDeliveryProofSchema,
  createDeliveryProofSchema,
} from '#validations/delivery-proof.validation';
import {
  searchDeliveryProofsService,
  getAllDeliveryProofsService,
  getDeliveryProofByIdService,
  updateDeliveryProofByIdService,
  deleteDeliveryProofByIdService,
  createDeliveryProofService,
} from '#services/delivery-proof.service';

export const searchDeliveryProofs = asyncHandler(async (req, res) => {
  const validatedQuery = searchDeliveryProofQuerySchema.parse(req.query);

  const deliveryProofs = await searchDeliveryProofsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian bukti pengiriman berhasil diambil',
    data: deliveryProofs,
  });
});

export const getAllDeliveryProofs = asyncHandler(async (req, res) => {
  const validatedQuery = deliveryProofQuerySchema.parse(req.query);

  const result = await getAllDeliveryProofsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar bukti pengiriman berhasil diambil',
    data: result,
  });
});

export const createDeliveryProof = asyncHandler(async (req, res) => {
  const validatedData = createDeliveryProofSchema.parse(req.body);

  const deliveryProof = await createDeliveryProofService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'Bukti pengiriman berhasil dibuat',
    data: deliveryProof,
  });
});

export const getDeliveryProofById = asyncHandler(async (req, res) => {
  const { id } = deliveryProofIdParamSchema.parse(req.params);

  const deliveryProof = await getDeliveryProofByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail bukti pengiriman berhasil diambil',
    data: deliveryProof,
  });
});

export const updateDeliveryProofById = asyncHandler(async (req, res) => {
  const { id } = deliveryProofIdParamSchema.parse(req.params);
  const validatedData = updateDeliveryProofSchema.parse(req.body);

  const deliveryProof = await updateDeliveryProofByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Bukti pengiriman berhasil diperbarui',
    data: deliveryProof,
  });
});

export const deleteDeliveryProofById = asyncHandler(async (req, res) => {
  const { id } = deliveryProofIdParamSchema.parse(req.params);

  await deleteDeliveryProofByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Bukti pengiriman berhasil dihapus permanen',
    data: null,
  });
});
