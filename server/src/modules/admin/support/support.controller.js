import { asyncHandler } from '#shared/utils/async-handler';

import { uploadAdminFile } from './manual-upload.service.js';
import * as service from './support.service.js';

export const uploadFile = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await uploadAdminFile(req.user, req.validatedBody, req.file) }));

export const listImages = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminImages(req.validatedQuery) }));
export const getImage = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminImage(req.validatedParams.id) }));
export const uploadImages = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.uploadAdminImages(req.user, req.validatedBody, req.files) }));
export const deleteImage = asyncHandler(async (req, res) => res.json({ success: true, data: await service.deleteAdminImage(req.user, req.validatedParams.id, req.validatedBody.reason) }));
export const listProofs = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminProofs(req.validatedQuery) }));
export const getProof = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminProof(req.validatedParams.id) }));
export const reviewProof = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.reviewAdminProof(req.user, req.validatedParams.id, req.validatedBody) }));
export const correctProof = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.correctAdminProof(req.user, req.validatedParams.id, req.validatedBody) }));
export const listSequences = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminSequences(req.validatedQuery) }));
export const getSequence = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminSequence(req.validatedParams.id) }));
export const correctSequence = asyncHandler(async (req, res) => res.json({ success: true, data: await service.correctAdminSequence(req.user, req.validatedParams.id, req.validatedBody) }));
