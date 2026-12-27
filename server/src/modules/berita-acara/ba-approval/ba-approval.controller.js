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
