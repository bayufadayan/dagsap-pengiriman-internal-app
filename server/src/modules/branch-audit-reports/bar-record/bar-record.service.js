import sequelize from '#config/db.config';
import * as imageRepository from '#modules/image-management/image-management.repository';
import { findSignatureById } from '#modules/user/user.repository';
import { FILE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { AppError } from '#shared/errors/app.error';

import * as repository from './bar-record.repository.js';

const requireSignature = async (userId, transaction) => {
  const user = await findSignatureById(userId, transaction);
  if (!user?.signature_url) throw new AppError('Buat tanda tangan di profil sebelum melanjutkan', 409);
  return user.signature_url;
};

const withoutSignature = (item) => {
  const data = typeof item.get === 'function' ? item.get({ plain: true }) : { ...item };
  delete data.signature_url;
  return data;
};

export const listAvailableTypes = async (userId) => {
  const roles = await repository.findUserRoles(userId);
  if (!roles.some((item) => item.role.code === 'auditor'))
    throw new AppError('Akses auditor ditolak', 403);
  return repository.findActiveTypes();
};

export const createRecord = (userId, data) =>
  sequelize.transaction(async (transaction) => {
    const roles = await repository.findUserRoles(userId, transaction);
    if (!roles.some((item) => item.role.code === 'auditor'))
      throw new AppError('Akses auditor ditolak', 403);
    const type = await repository.findActiveType(data.type_id, transaction);
    if (!type) throw new AppError('Type tidak ditemukan atau tidak aktif', 400);
    const sections = await repository.findTypeSections(type.id, transaction);
    if (!sections.length) throw new AppError('Type belum memiliki section aktif', 400);
    if (data.location_id && !(await repository.findLocation(data.location_id, transaction)))
      throw new AppError('Lokasi tidak ditemukan', 400);
    if (
      data.start_visit_date &&
      data.end_visit_date &&
      data.start_visit_date > data.end_visit_date
    )
      throw new AppError('Periode kunjungan tidak valid', 400);
    const record = await repository.createRecord(
      { ...data, auditor_id: userId },
      transaction
    );
    await repository.createRecordSections(
      sections.map((item) => ({
        record_id: record.id,
        section_id: item.section_id,
        response_role_id: item.response_role_id,
        sort_order: item.sort_order,
      })),
      transaction
    );
    return record;
  });

export const updateRecord = (userId, id, data) =>
  sequelize.transaction(async (transaction) => {
    const record = await repository.findRecord(id, transaction);
    if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
    const roles = await repository.findUserRoles(userId, transaction);
    if (record.auditor_id !== userId || !roles.some((item) => item.role.code === 'auditor'))
      throw new AppError('Akses auditor ditolak', 403);
    if (record.status !== 'DRAFT') throw new AppError('Laporan sudah dikirim', 409);
    const { sections, ...updates } = data;
    if (
      updates.location_id &&
      !(await repository.findLocation(updates.location_id, transaction))
    )
      throw new AppError('Lokasi tidak ditemukan', 400);
    const start =
      updates.start_visit_date === undefined
        ? record.start_visit_date
        : updates.start_visit_date;
    const end =
      updates.end_visit_date === undefined ? record.end_visit_date : updates.end_visit_date;
    if (start && end && start > end)
      throw new AppError('Periode kunjungan tidak valid', 400);
    const current = await repository.findRecordSections(id, transaction);
    for (const entry of sections ?? []) {
      const target = current.find((item) => item.id === entry.id);
      if (!target) throw new AppError('Section tidak termasuk laporan', 400);
      await target.update(
        {
          ...(entry.report !== undefined && { report: entry.report }),
          ...(entry.recommendation !== undefined && {
            recommendation: entry.recommendation,
          }),
        },
        { transaction }
      );
    }
    await record.update(updates, { transaction });
    return record;
  });

export const submitRecord = (userId, id) =>
  sequelize.transaction(async (transaction) => {
    const record = await repository.findRecord(id, transaction);
    if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
    const roles = await repository.findUserRoles(userId, transaction);
    if (record.auditor_id !== userId || !roles.some((item) => item.role.code === 'auditor'))
      throw new AppError('Akses auditor ditolak', 403);
    if (record.status !== 'DRAFT') throw new AppError('Laporan sudah dikirim', 409);
    if (
      !record.location_id ||
      !record.start_visit_date ||
      !record.end_visit_date ||
      record.start_visit_date > record.end_visit_date
    )
      throw new AppError('Lokasi dan periode kunjungan wajib diisi', 400);
    const sections = await repository.findRecordSections(id, transaction);
    if (
      !sections.length ||
      sections.some((item) => !item.report?.trim() || !item.recommendation?.trim())
    )
      throw new AppError('Report dan recommendation wajib diisi pada semua section', 400);
    await record.update(
      { status: 'WAITING_RESPONSE', submitted_at: new Date() },
      { transaction }
    );
    return record;
  });

export const saveResponse = (userId, id, response, submit) =>
  sequelize.transaction(async (transaction) => {
    const record = await repository.findRecord(id, transaction);
    if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
    if (record.status !== 'WAITING_RESPONSE')
      throw new AppError('Laporan tidak menunggu tanggapan', 409);
    const roles = await repository.findUserRoles(userId, transaction);
    const roleIds = roles.map((item) => item.bar_role_id);
    const sections = await repository.findRecordSections(id, transaction);
    const assigned = sections.filter(
      (item) => roleIds.includes(item.response_role_id) && !item.response_id
    );
    if (!assigned.length)
      throw new AppError('Tidak ada section yang dapat ditanggapi', 403);
    if (submit && !response?.trim()) throw new AppError('Tanggapan wajib diisi', 400);
    const signatureUrl = submit ? await requireSignature(userId, transaction) : null;
    let item = await repository.findResponse(id, userId, transaction);
    if (item?.submitted_at) throw new AppError('Tanggapan sudah dikirim', 409);
    if (item) await item.update({ response }, { transaction });
    else
      item = await repository.createResponse(
        { record_id: id, user_id: userId, response },
        transaction
      );
    if (submit) {
      await item.update({ submitted_at: new Date(), signature_url: signatureUrl }, { transaction });
      for (const section of assigned)
        await section.update({ response_id: item.id }, { transaction });
      if (sections.every((section) => section.response_id))
        await record.update({ status: 'WAITING_REVIEW' }, { transaction });
    }
    return item;
  });

export const submitReview = (userId, id, review) =>
  sequelize.transaction(async (transaction) => {
    const record = await repository.findRecord(id, transaction);
    if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
    const roles = await repository.findUserRoles(userId, transaction);
    if (!roles.some((item) => item.role.code === 'pic_auditor'))
      throw new AppError('Akses PIC Auditor ditolak', 403);
    if (record.status !== 'WAITING_REVIEW')
      throw new AppError('Laporan tidak menunggu review', 409);
    const signatureUrl = await requireSignature(userId, transaction);
    const item = await repository.createReview(
      { record_id: id, reviewer_id: userId, review, submitted_at: new Date(), signature_url: signatureUrl },
      transaction
    );
    await record.update({ status: 'WAITING_FINAL_SUBMIT' }, { transaction });
    return item;
  });

export const completeRecord = (userId, id) =>
  sequelize.transaction(async (transaction) => {
    const record = await repository.findRecord(id, transaction);
    if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
    const roles = await repository.findUserRoles(userId, transaction);
    if (record.auditor_id !== userId || !roles.some((item) => item.role.code === 'auditor'))
      throw new AppError('Akses auditor ditolak', 403);
    if (record.status !== 'WAITING_FINAL_SUBMIT')
      throw new AppError('Laporan belum siap diselesaikan', 409);
    const signatureUrl = await requireSignature(userId, transaction);
    await record.update({
      status: 'COMPLETED', completed_at: new Date(),
      auditor_signature_url: signatureUrl,
    }, { transaction });
    return record;
  });

export const getRecord = async (userId, id) => {
  const record = await repository.findRecord(id);
  if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
  const roles = await repository.findUserRoles(userId);
  const sections = await repository.findRecordSections(id);
  const isAuditor =
    roles.some((item) => item.role.code === 'auditor') &&
    (record.auditor_id === userId || record.status === 'COMPLETED');
  const isReviewer =
    roles.some((item) => item.role.code === 'pic_auditor') &&
    ['WAITING_REVIEW', 'WAITING_FINAL_SUBMIT', 'COMPLETED'].includes(record.status);
  const roleIds = roles.map((item) => item.bar_role_id);
  const ownSections = sections.filter((section) =>
    roleIds.includes(section.response_role_id)
  );
  if (!isAuditor && !isReviewer && (record.status === 'DRAFT' || !ownSections.length))
    throw new AppError('Akses laporan audit ditolak', 403);
  const responses = await repository.findRecordResponses(id);
  const review = isAuditor || isReviewer ? await repository.findRecordReview(id) : null;
  const visibleSections = isAuditor || isReviewer ? sections : ownSections;
  const images = visibleSections.length
    ? await imageRepository.listActiveImagesBySources(
        FILE_SOURCE_TYPE.BAR_SECTION_ATTACHMENT,
        visibleSections.map((section) => section.id)
      )
    : [];
  const visibleResponseIds = visibleSections.map((section) => section.response_id);
  const ownResponse = responses.find((item) => item.user_id === userId);
  const canExportPdf = record.status === 'COMPLETED' && (isAuditor || isReviewer);
  const { auditor_signature_url: signatureUrl, ...recordData } = record.get({ plain: true });
  return {
    ...recordData,
    ...(canExportPdf && { auditor_signature_url: signatureUrl ?? null }),
    can_export_pdf: canExportPdf,
    sections: visibleSections.map((section) => ({
      ...(typeof section.get === 'function' ? section.get({ plain: true }) : section),
      attachments: images
        .filter((image) => String(image.source_row_id) === String(section.id))
        .map((image) => ({
          id: image.id,
          file_name: image.original_file_name ?? image.file_name,
          mime_type: image.mime_type,
          file_size: image.file_size,
        })),
    })),
    can_respond:
      record.status === 'WAITING_RESPONSE' &&
      !ownResponse?.submitted_at &&
      ownSections.some((section) => !section.response_id),
    responses: responses.filter((item) =>
      isAuditor || isReviewer
        ? item.submitted_at || item.user_id === userId
        : item.user_id === userId ||
          (item.submitted_at && visibleResponseIds.includes(item.id))
    ).map((item) => canExportPdf ? item : withoutSignature(item)),
    review: review && !canExportPdf ? withoutSignature(review) : review,
  };
};

export const listRecords = async (userId, query) => {
  const roles = await repository.findUserRoles(userId);
  if (!roles.length) throw new AppError('Akses laporan audit ditolak', 403);
  if (query.view === 'history')
    return repository.listRecords({ location_id: query.location_id, status: 'COMPLETED' });
  if (query.view === 'mine') {
    if (!roles.some((item) => item.role.code === 'auditor'))
      throw new AppError('Akses auditor ditolak', 403);
    return repository.listRecords({ auditor_id: userId });
  }
  if (query.view === 'reviews') {
    if (!roles.some((item) => item.role.code === 'pic_auditor'))
      throw new AppError('Akses PIC Auditor ditolak', 403);
    return repository.listRecords({ status: 'WAITING_REVIEW' });
  }
  return repository.findAssignedRecords(roles.map((item) => item.bar_role_id));
};
