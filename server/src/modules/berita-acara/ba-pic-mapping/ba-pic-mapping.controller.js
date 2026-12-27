import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-pic-mapping.service.js';

export const listBaPicMappingsController = asyncHandler(async (req, res) => {
  const data = await service.listBaPicMappings(req.validatedQuery.flow_id);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar mapping PIC berhasil diambil', data });
});

export const getBaPicMappingController = asyncHandler(async (req, res) => {
  const data = await service.getBaPicMapping(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail mapping PIC berhasil diambil', data });
});

export const createBaPicMappingController = asyncHandler(async (req, res) => {
  const data = await service.createBaPicMapping(req.user, req.validatedBody);
  return res
    .status(201)
    .json({ success: true, message: 'Mapping PIC berhasil dibuat', data });
});

export const patchBaPicMappingController = asyncHandler(async (req, res) => {
  const data = await service.patchBaPicMapping(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );
  return res
    .status(200)
    .json({ success: true, message: 'Mapping PIC berhasil diperbarui', data });
});

export const setDefaultBaPicMappingController = asyncHandler(async (req, res) => {
  const data = await service.setDefaultBaPicMapping(req.user, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Mapping default berhasil ditetapkan', data });
});

export const deleteBaPicMappingController = asyncHandler(async (req, res) => {
  await service.deleteBaPicMapping(req.user, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Mapping PIC berhasil dihapus', data: null });
});
