import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-approval.service.js';

export const approveBaController = asyncHandler(async (req, res) => {
  const data = await service.decideBaApproval(
    req.user.id,
    req.validatedParams.id,
    'approved'
  );
  return res.status(200).json({ success: true, message: 'Berita acara disetujui', data });
});

export const rejectBaController = asyncHandler(async (req, res) => {
  const data = await service.decideBaApproval(
    req.user.id,
    req.validatedParams.id,
    'rejected'
  );
  return res.status(200).json({ success: true, message: 'Berita acara ditolak', data });
});

export const requestBaRevisionController = asyncHandler(async (req, res) => {
  const data = await service.decideBaApproval(
    req.user.id, req.validatedParams.id, 'revision_requested', req.validatedBody.note
  );
  return res.status(200).json({ success: true, message: 'Revisi berhasil diminta', data });
});
