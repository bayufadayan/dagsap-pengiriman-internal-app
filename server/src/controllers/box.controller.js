import { asyncHandler } from '#utils/asyncHandler';
import {
  boxIdParamSchema,
  boxQuerySchema,
  searchBoxQuerySchema,
  updateBoxSchema,
} from '#validations/box.validation';
import {
  searchBoxesService,
  getAllBoxesService,
  getBoxByIdService,
  updateBoxByIdService,
  deleteBoxByIdService,
} from '#services/box.service';

export const searchBoxes = asyncHandler(async (req, res) => {
  const validatedQuery = searchBoxQuerySchema.parse(req.query);

  const boxes = await searchBoxesService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian box berhasil diambil',
    data: boxes,
  });
});

export const getAllBoxes = asyncHandler(async (req, res) => {
  const validatedQuery = boxQuerySchema.parse(req.query);

  const result = await getAllBoxesService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar box berhasil diambil',
    data: result,
  });
});

export const getBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);

  const box = await getBoxByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail box berhasil diambil',
    data: box,
  });
});

export const updateBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);
  const validatedData = updateBoxSchema.parse(req.body);

  const box = await updateBoxByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil diperbarui',
    data: box,
  });
});

export const deleteBoxById = asyncHandler(async (req, res) => {
  const { id } = boxIdParamSchema.parse(req.params);

  await deleteBoxByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Box berhasil dihapus permanen',
    data: null,
  });
});
