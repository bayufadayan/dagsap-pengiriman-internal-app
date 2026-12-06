import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './update.service.js';

export const adminUpdateControllers = {
  list: asyncHandler(async (req, res) => {
    const data = await service.listAdminUpdatesService(req.validatedQuery);
    return res
      .status(200)
      .json({ success: true, message: 'Daftar pembaruan admin berhasil diambil', data });
  }),
  baseVersions: asyncHandler(async (req, res) => {
    const data = await service.getBaseVersionsService();
    return res
      .status(200)
      .json({ success: true, message: 'Daftar versi utama berhasil diambil', data });
  }),
  detail: asyncHandler(async (req, res) => {
    const data = await service.getAdminUpdateService(req.validatedParams.id);
    return res
      .status(200)
      .json({ success: true, message: 'Detail pembaruan admin berhasil diambil', data });
  }),
  create: asyncHandler(async (req, res) => {
    const data = await service.createAdminUpdateService(req.user, req.validatedBody);
    return res
      .status(201)
      .json({ success: true, message: 'Draft pembaruan berhasil dibuat', data });
  }),
  patch: asyncHandler(async (req, res) => {
    const data = await service.patchAdminUpdateService(
      req.user,
      req.validatedParams.id,
      req.validatedBody
    );
    return res
      .status(200)
      .json({ success: true, message: 'Pembaruan berhasil diperbarui', data });
  }),
  delete: asyncHandler(async (req, res) => {
    await service.deleteAdminUpdateService(req.user, req.validatedParams.id);
    return res
      .status(200)
      .json({ success: true, message: 'Draft pembaruan berhasil dihapus', data: null });
  }),
  publish: asyncHandler(async (req, res) => {
    const data = await service.changeUpdatePublicationService(
      req.user,
      req.validatedParams.id,
      'publish',
      req.validatedBody
    );
    return res.status(200).json({
      success: true,
      message:
        data.publication_state === 'scheduled'
          ? 'Pembaruan berhasil dijadwalkan'
          : 'Pembaruan berhasil dipublikasikan',
      data,
    });
  }),
  cancelSchedule: asyncHandler(async (req, res) => {
    const data = await service.changeUpdatePublicationService(
      req.user,
      req.validatedParams.id,
      'cancel-schedule'
    );
    return res
      .status(200)
      .json({ success: true, message: 'Jadwal pembaruan berhasil dibatalkan', data });
  }),
  stopModal: asyncHandler(async (req, res) => {
    const data = await service.changeUpdatePublicationService(
      req.user,
      req.validatedParams.id,
      'stop-modal'
    );
    return res
      .status(200)
      .json({ success: true, message: 'Modal pengumuman berhasil dihentikan', data });
  }),
  withdraw: asyncHandler(async (req, res) => {
    const data = await service.changeUpdatePublicationService(
      req.user,
      req.validatedParams.id,
      'withdraw'
    );
    return res
      .status(200)
      .json({ success: true, message: 'Pembaruan berhasil ditarik', data });
  }),
};
