import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-approval-flow.service.js';

export const listBaApprovalFlowsController = asyncHandler(async (req, res) => {
  const data = await service.listBaApprovalFlows(req.validatedQuery.type_id);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar flow BA berhasil diambil', data });
});

export const getBaApprovalFlowController = asyncHandler(async (req, res) => {
  const data = await service.getBaApprovalFlow(req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail flow BA berhasil diambil', data });
});

export const createBaApprovalFlowController = asyncHandler(async (req, res) => {
  const data = await service.createBaApprovalFlow(req.user, req.validatedBody);
  return res.status(201).json({ success: true, message: 'Flow BA berhasil dibuat', data });
});

export const patchBaApprovalFlowController = asyncHandler(async (req, res) => {
  const data = await service.patchBaApprovalFlow(
    req.user,
    req.validatedParams.id,
    req.validatedBody
  );
  return res
    .status(200)
    .json({ success: true, message: 'Flow BA berhasil diperbarui', data });
});

export const setDefaultBaApprovalFlowController = asyncHandler(async (req, res) => {
  const data = await service.setDefaultBaApprovalFlow(req.user, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Flow default berhasil ditetapkan', data });
});
