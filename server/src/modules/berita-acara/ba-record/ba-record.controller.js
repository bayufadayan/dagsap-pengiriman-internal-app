import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './ba-record.service.js';

export const createBaRecordController = asyncHandler(async (req, res) => {
  const data = await service.createBaRecord(req.user.id, req.validatedBody, req.files ?? []);
  return res
    .status(201)
    .json({ success: true, message: 'Berita acara berhasil diajukan', data });
});

export const submitBaRevisionController = asyncHandler(async (req, res) => {
  const data = await service.submitBaRevision(
    req.user.id, req.validatedParams.id, req.validatedBody, req.files ?? []
  );
  return res.status(200).json({ success: true, message: 'Revisi berhasil diajukan', data });
});

export const getBaRecordDetailController = asyncHandler(async (req, res) => {
  const data = await service.getBaRecordDetail(req.user.id, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail berita acara berhasil diambil', data });
});

export const listAvailableBaTypesController = asyncHandler(async (req, res) => {
  const data = await service.listAvailableBaTypes(req.user.id);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar type BA berhasil diambil', data });
});

export const getAvailableBaTypeController = asyncHandler(async (req, res) => {
  const data = await service.getAvailableBaType(req.user.id, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail type BA berhasil diambil', data });
});

export const listMyBaRecordsController = asyncHandler(async (req, res) => {
  const data = await service.listMyBaRecords(req.user.id, req.validatedQuery.view);
  return res
    .status(200)
    .json({ success: true, message: 'Daftar berita acara berhasil diambil', data });
});
