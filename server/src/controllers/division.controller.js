import { asyncHandler } from '#utils/asyncHandler';
import {
  divisionIdParamSchema,
  divisionQuerySchema,
  searchDivisionQuerySchema,
  createDivisionSchema,
  updateDivisionSchema,
} from '#validations/division.validation';
import {
  searchDivisionsService,
  getAllDivisionsService,
  getDivisionByIdService,
  createDivisionService,
  updateDivisionService,
  deleteDivisionService,
} from '#services/division.service';

export const searchDivisions = asyncHandler(async (req, res) => {
  const { q } = searchDivisionQuerySchema.parse(req.query);

  const divisions = await searchDivisionsService(q);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian divisi berhasil diambil',
    data: divisions,
  });
});

export const getAllDivisions = asyncHandler(async (req, res) => {
  const validatedQuery = divisionQuerySchema.parse(req.query);

  const result = await getAllDivisionsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar divisi berhasil diambil',
    data: result,
  });
});

export const getDivisionById = asyncHandler(async (req, res) => {
  const { id } = divisionIdParamSchema.parse(req.params);

  const division = await getDivisionByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail divisi berhasil diambil',
    data: division,
  });
});

export const createDivision = asyncHandler(async (req, res) => {
  const validatedData = createDivisionSchema.parse(req.body);

  const division = await createDivisionService(validatedData);

  return res.status(201).json({
    success: true,
    message: 'Divisi berhasil dibuat',
    data: division,
  });
});

export const updateDivision = asyncHandler(async (req, res) => {
  const { id } = divisionIdParamSchema.parse(req.params);
  const validatedData = updateDivisionSchema.parse(req.body);

  const division = await updateDivisionService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Divisi berhasil diperbarui',
    data: division,
  });
});

export const deleteDivision = asyncHandler(async (req, res) => {
  const { id } = divisionIdParamSchema.parse(req.params);

  await deleteDivisionService(id);

  return res.status(200).json({
    success: true,
    message: 'Divisi berhasil dinonaktifkan',
    data: null,
  });
});
