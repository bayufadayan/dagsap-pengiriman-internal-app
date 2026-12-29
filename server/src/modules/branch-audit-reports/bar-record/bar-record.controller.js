import { AppError } from '#shared/errors/app.error';
import { asyncHandler } from '#shared/utils/async-handler';

import * as service from './bar-record.service.js';
import * as attachments from './bar-record-attachments.service.js';

export const getAccessController = asyncHandler(async (req, res) => {
  const data = await service.getAccess(req.user.id);
  return res.json({ success: true, data });
});

export const uploadAttachmentController = asyncHandler(async (req, res) => {
  const { id, sectionId } = req.validatedParams;
  const data = await attachments.uploadBarAttachment(req.user.id, id, sectionId, req.file);
  return res.status(201).json({ success: true, data });
});

export const deleteAttachmentController = asyncHandler(async (req, res) => {
  const { id, sectionId, attachmentId } = req.validatedParams;
  await attachments.deleteBarAttachment(req.user.id, id, sectionId, attachmentId);
  return res.json({ success: true });
});

export const downloadAttachmentController = asyncHandler(async (req, res) => {
  const { id, sectionId, attachmentId } = req.validatedParams;
  const record = await service.getRecord(req.user.id, id);
  if (!record.sections.some((section) => String(section.id) === String(sectionId)))
    throw new AppError('Akses section ditolak', 403);
  const file = await attachments.downloadBarAttachment(sectionId, attachmentId);
  res.attachment(file.fileName);
  res.set('Content-Type', file.mimeType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, no-store');
  return res.send(file.buffer);
});

export const listAvailableTypesController = asyncHandler(async (req, res) => {
  const data = await service.listAvailableTypes(req.user.id);
  return res
    .status(200)
    .json({ success: true, message: 'Type audit berhasil diambil', data });
});
export const listRecordsController = asyncHandler(async (req, res) => {
  const data = await service.listRecords(req.user.id, req.validatedQuery);
  return res
    .status(200)
    .json({ success: true, message: 'Laporan audit berhasil diambil', data });
});
export const getRecordController = asyncHandler(async (req, res) => {
  const data = await service.getRecord(req.user.id, req.validatedParams.id);
  return res
    .status(200)
    .json({ success: true, message: 'Detail laporan berhasil diambil', data });
});
export const createRecordController = asyncHandler(async (req, res) => {
  const data = await service.createRecord(req.user.id, req.validatedBody);
  return res
    .status(201)
    .json({ success: true, message: 'Draft laporan berhasil dibuat', data });
});
export const updateRecordController = asyncHandler(async (req, res) => {
  const data = await service.updateRecord(
    req.user.id,
    req.validatedParams.id,
    req.validatedBody
  );
  return res
    .status(200)
    .json({ success: true, message: 'Draft laporan berhasil disimpan', data });
});
export const submitRecordController = asyncHandler(async (req, res) => {
  const data = await service.submitRecord(req.user.id, req.validatedParams.id);
  return res.status(200).json({ success: true, message: 'Laporan berhasil dikirim', data });
});
export const saveResponseController = asyncHandler(async (req, res) => {
  const data = await service.saveResponse(
    req.user.id,
    req.validatedParams.id,
    req.validatedBody.response,
    false
  );
  return res
    .status(200)
    .json({ success: true, message: 'Draft tanggapan berhasil disimpan', data });
});
export const submitResponseController = asyncHandler(async (req, res) => {
  const data = await service.saveResponse(
    req.user.id,
    req.validatedParams.id,
    req.validatedBody.response,
    true
  );
  return res
    .status(200)
    .json({ success: true, message: 'Tanggapan berhasil dikirim', data });
});
export const submitReviewController = asyncHandler(async (req, res) => {
  const data = await service.submitReview(
    req.user.id,
    req.validatedParams.id,
    req.validatedBody.review
  );
  return res.status(200).json({ success: true, message: 'Review berhasil dikirim', data });
});
export const completeRecordController = asyncHandler(async (req, res) => {
  const data = await service.completeRecord(req.user.id, req.validatedParams.id);
  return res.status(200).json({ success: true, message: 'Laporan audit selesai', data });
});
