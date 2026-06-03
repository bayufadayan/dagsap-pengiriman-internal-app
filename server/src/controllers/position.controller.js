import { asyncHandler } from '#utils/asyncHandler';
import {
  positionIdParamSchema,
  positionQuerySchema,
  searchPositionQuerySchema,
  createPositionSchema,
  updatePositionSchema,
} from '#validations/position.validation';
import {
  searchPositionsService,
  getAllPositionsService,
  getPositionByIdService,
  createPositionService,
  updatePositionService,
  deletePositionService,
} from '#services/position.service';

export const searchPositions = asyncHandler(async (req, res) => {
  const validatedQuery = searchPositionQuerySchema.parse(req.query);

  const positions = await searchPositionsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian posisi berhasil diambil',
    data: positions,
  });
});

export const getAllPositions = asyncHandler(async (req, res) => {
  const validatedQuery = positionQuerySchema.parse(req.query);

  const result = await getAllPositionsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar posisi berhasil diambil',
    data: result,
  });
});

export const getPositionById = asyncHandler(async (req, res) => {
  const { id } = positionIdParamSchema.parse(req.params);

  const position = await getPositionByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail posisi berhasil diambil',
    data: position,
  });
});

export const createPosition = asyncHandler(async (req, res) => {
  const validatedData = createPositionSchema.parse(req.body);

  const position = await createPositionService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'Posisi berhasil dibuat',
    data: position,
  });
});

export const updatePosition = asyncHandler(async (req, res) => {
  const { id } = positionIdParamSchema.parse(req.params);
  const validatedData = updatePositionSchema.parse(req.body);

  const position = await updatePositionService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Posisi berhasil diperbarui',
    data: position,
  });
});

export const deletePosition = asyncHandler(async (req, res) => {
  const { id } = positionIdParamSchema.parse(req.params);

  await deletePositionService(id);

  return res.status(200).json({
    success: true,
    message: 'Posisi berhasil dinonaktifkan',
    data: null,
  });
});
