import { asyncHandler } from '#utils/asyncHandler';
import {
  complaintIdParamSchema,
  complaintQuerySchema,
  searchComplaintQuerySchema,
  updateComplaintSchema,
} from '#validations/complaint.validation';
import {
  searchComplaintsService,
  getAllComplaintsService,
  getComplaintByIdService,
  updateComplaintByIdService,
  deleteComplaintByIdService,
} from '#services/complaint.service';

export const searchComplaints = asyncHandler(async (req, res) => {
  const validatedQuery = searchComplaintQuerySchema.parse(req.query);

  const complaints = await searchComplaintsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Hasil pencarian komplain berhasil diambil',
    data: complaints,
  });
});

export const getAllComplaints = asyncHandler(async (req, res) => {
  const validatedQuery = complaintQuerySchema.parse(req.query);

  const result = await getAllComplaintsService(validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Daftar komplain berhasil diambil',
    data: result,
  });
});

export const getComplaintById = asyncHandler(async (req, res) => {
  const { id } = complaintIdParamSchema.parse(req.params);

  const complaint = await getComplaintByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Detail komplain berhasil diambil',
    data: complaint,
  });
});

export const updateComplaintById = asyncHandler(async (req, res) => {
  const { id } = complaintIdParamSchema.parse(req.params);
  const validatedData = updateComplaintSchema.parse(req.body);

  const complaint = await updateComplaintByIdService(id, validatedData);

  return res.status(200).json({
    success: true,
    message: 'Komplain berhasil diperbarui',
    data: complaint,
  });
});

export const deleteComplaintById = asyncHandler(async (req, res) => {
  const { id } = complaintIdParamSchema.parse(req.params);

  await deleteComplaintByIdService(id);

  return res.status(200).json({
    success: true,
    message: 'Komplain berhasil dihapus permanen',
    data: null,
  });
});
