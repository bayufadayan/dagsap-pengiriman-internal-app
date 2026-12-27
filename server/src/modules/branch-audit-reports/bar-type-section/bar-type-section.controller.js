import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-type-section.service.js';

export const getTypeSectionsController = asyncHandler(async (req, res) => {
  const data = await service.getTypeSections(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Mapping section type BAR berhasil diambil', data });
});

export const replaceTypeSectionsController = asyncHandler(async (req, res) => {
  const data = await service.replaceTypeSections(
    req.validatedParams.id,
    req.validatedBody.sections
  );
  return res
    .status(200)
    .json({ success: true, message: 'Mapping section type BAR berhasil diperbarui', data });
});

export const getSectionTypesController = asyncHandler(async (req, res) => {
  const data = await service.getSectionTypes(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Mapping type section BAR berhasil diambil', data });
});

export const replaceSectionTypesController = asyncHandler(async (req, res) => {
  const data = await service.replaceSectionTypes(
    req.validatedParams.id,
    req.validatedBody.types
  );
  return res
    .status(200)
    .json({ success: true, message: 'Mapping type section BAR berhasil diperbarui', data });
});
