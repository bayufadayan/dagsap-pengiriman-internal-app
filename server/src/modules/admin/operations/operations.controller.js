import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './operations.service.js';

export const listBoxes = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminBoxes(req.validatedQuery) }));
export const getBox = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminBox(req.validatedParams.id) }));
export const createBox = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createAdminBox(req.user, req.validatedBody) }));
export const runBoxAction = asyncHandler(async (req, res) => res.json({ success: true, data: await service.runAdminBoxAction(req.user, req.validatedParams.id, req.params.action, req.validatedBody) }));
export const listTrips = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminTrips(req.validatedQuery) }));
export const getTrip = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminTrip(req.validatedParams.id) }));
export const manualPickup = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createAdminManualPickup(req.user, req.validatedBody) }));
export const reassignTrip = asyncHandler(async (req, res) => res.json({ success: true, data: await service.reassignAdminTrip(req.user, req.validatedParams.id, req.validatedBody) }));
export const departTrip = asyncHandler(async (req, res) => res.json({ success: true, data: await service.departAdminTrip(req.user, req.validatedParams.id, req.validatedBody) }));
export const arriveTrip = asyncHandler(async (req, res) => res.json({ success: true, data: await service.arriveAdminTrip(req.user, req.validatedParams.id, req.validatedBody, req.files) }));
export const listCancellations = asyncHandler(async (req, res) => res.json({ success: true, data: await service.listAdminCancellations(req.validatedQuery) }));
export const getCancellation = asyncHandler(async (req, res) => res.json({ success: true, data: await service.getAdminCancellation(req.validatedParams.id) }));
export const createCancellation = asyncHandler(async (req, res) => res.status(201).json({ success: true, data: await service.createAdminCancellation(req.user, req.validatedBody) }));
export const reviewCancellation = asyncHandler(async (req, res) => res.json({ success: true, data: await service.reviewAdminCancellation(req.user, req.validatedParams.id, req.params.decision, req.validatedBody) }));
