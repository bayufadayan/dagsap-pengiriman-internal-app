import sequelize from '#config/db.config';
import * as imageRepository from '#modules/image-management/image-management.repository';
import { IMAGE_SOURCE_TYPE } from '#modules/upload/upload.constant';
import { findSignatureById } from '#modules/user/user.repository';
import { AppError } from '#shared/errors/app.error';

import * as approvalRepository from '../ba-approval/ba-approval.repository.js';
import * as flowRepository from '../ba-approval-flow/ba-approval-flow.repository.js';
import * as mappingRepository from '../ba-pic-mapping/ba-pic-mapping.repository.js';
import { validateBaMappingSteps } from '../ba-pic-mapping/ba-pic-mapping.service.js';
import * as typeRepository from '../ba-type/ba-type.repository.js';
import * as userRoleRepository from '../ba-user-role/ba-user-role.repository.js';
import * as repository from './ba-record.repository.js';
import { deleteBaAttachmentPages, uploadBaAttachmentPages } from './ba-record-attachments.service.js';

const getNextBaNumber = async (transaction) => {
  const yearPrefix = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
    .format(new Date())
    .slice(-2);
  const numbers = await repository.findBaNumbersByYearPrefix(yearPrefix, transaction);
  const sequence = numbers.reduce((latest, { ba_number_sequence }) => {
    const match = new RegExp(`^${yearPrefix}(\\d{5})$`).exec(ba_number_sequence);
    return match ? Math.max(latest, Number(match[1])) : latest;
  }, 0);
  if (sequence >= 99999) {
    throw new AppError('Nomor BA tahun ini sudah mencapai batas 99999.', 409);
  }
  return `${yearPrefix}${String(sequence + 1).padStart(5, '0')}`;
};

const validateBaFieldValues = (fields, fieldValues) => {
  if (!Array.isArray(fields)) throw new AppError('Field Type BA tidak valid', 400);
  const allowed = new Set(fields.map((field) => field.key));
  if (Object.keys(fieldValues).some((key) => !allowed.has(key))) {
    throw new AppError('Terdapat field yang tidak sesuai dengan Type BA', 400);
  }
  for (const field of fields) {
    const value = fieldValues[field.key];
    if (
      value === undefined ||
      value === null ||
      (typeof value === 'string' && !value.trim())
    ) {
      if (field.required) throw new AppError(`Field ${field.label} wajib diisi`, 400);
      continue;
    }
    if (
      (field.type === 'number' &&
        (typeof value !== 'number' || !Number.isFinite(value))) ||
      (['string', 'textarea', 'date', 'select'].includes(field.type) &&
        typeof value !== 'string')
    ) {
      throw new AppError(`Tipe field ${field.label} tidak sesuai`, 400);
    }
    if (field.type === 'select' && !field.options?.includes(value)) {
      throw new AppError(`Pilihan ${field.label} tidak valid`, 400);
    }
    if (field.type === 'date') {
      const date = new Date(`${value}T00:00:00Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      ) {
        throw new AppError(`Tanggal ${field.label} tidak valid`, 400);
      }
    }
  }
};

const createBaRecordAttempt = (userId, data, pages, reservedNumber) =>
  sequelize.transaction(async (transaction) => {
    const role = await userRoleRepository.findBaUserRoleByUserIdAndRole(
      userId,
      'creator',
      transaction
    );
    if (!role) throw new AppError('Akses Berita Acara ditolak', 403);

    const type = await typeRepository.findBaTypeById(data.ba_type_id, transaction);
    if (!type || type.status !== 'active')
      throw new AppError('Type BA tidak ditemukan atau tidak aktif', 400);
    if (!type.number_prefix)
      throw new AppError('Prefix nomor Type BA belum diatur oleh admin.', 400);
    validateBaFieldValues(type.fields, data.field_values);

    const defaultFlow = await flowRepository.findDefaultBaApprovalFlowByTypeId(
      type.id,
      transaction
    );
    if (!defaultFlow) throw new AppError('Flow default belum tersedia', 400);
    const flow = await flowRepository.findBaApprovalFlowById(defaultFlow.id, transaction);
    if (!flow?.is_default || flow.status !== 'active')
      throw new AppError('Flow default belum aktif', 400);
    const defaultMapping = await mappingRepository.findDefaultBaPicMappingByFlowId(
      flow.id,
      transaction
    );
    if (!defaultMapping) throw new AppError('Mapping PIC default belum tersedia', 400);
    const mapping = await mappingRepository.findBaPicMappingById(
      defaultMapping.id,
      transaction
    );
    if (!mapping?.is_default || mapping.status !== 'active')
      throw new AppError('Mapping PIC default belum aktif', 400);
    const assignments = await mappingRepository.findBaPicMappingSteps(
      mapping.id,
      transaction
    );
    await validateBaMappingSteps(flow.id, assignments, transaction);
    const steps = await flowRepository.findBaApprovalFlowSteps(flow.id, transaction);
    if (
      !steps.length ||
      steps[0].role !== 'creator' ||
      steps.slice(1).some((step) => step.role !== 'verificator')
    ) {
      throw new AppError('Flow harus dimulai Creator dan dilanjutkan Verificator', 400);
    }
    const creator = await findSignatureById(userId, transaction);
    if (!creator?.is_active || !creator.signature_url) {
      throw new AppError('Isi tanda tangan di Profil sebelum mengajukan BA.', 400);
    }
    const baNumberSequence = reservedNumber ?? await getNextBaNumber(transaction);
    const record = await repository.createBaRecord(
      {
        ba_type_id: type.id,
        ba_approval_flow_id: flow.id,
        ba_pic_mapping_id: mapping.id,
        creator_id: userId,
        ba_number: `${type.number_prefix}${baNumberSequence}`,
        ba_number_sequence: baNumberSequence,
        field_values: data.field_values,
        status: steps.length > 1 ? 'pending' : 'approved',
      },
      transaction
    );
    const now = new Date();
    await repository.createBaApprovals(
      steps.map((step, index) => ({
        ba_record_id: record.id,
        ba_approval_flow_step_id: step.id,
        status: index === 0 ? 'approved' : index === 1 ? 'pending' : 'waiting',
        decided_at: index === 0 ? now : null,
        signature_url: index === 0 ? creator.signature_url : null,
        // Preserve the step permissions that applied when this BA was submitted.
        can_request_revision: step.can_request_revision ?? false,
        can_reject: step.can_reject ?? true,
      })),
      transaction
    );
    if (pages.length) {
      await imageRepository.bulkCreateImages(pages.map((page) => ({
        source_type: IMAGE_SOURCE_TYPE.BA_ATTACHMENT,
        source_row_id: String(record.id),
        uploaded_by_id: userId,
        image_url: page.image_url,
        file_name: page.file_name,
        external_full_path: page.external_full_path,
        mime_type: page.mime_type,
        file_size: page.file_size,
        deleted_at: null,
      })), transaction);
    }
    return record;
  });

export const createBaRecord = async (userId, data, files = []) => {
  if (files.length) {
    const role = await userRoleRepository.findBaUserRoleByUserIdAndRole(userId, 'creator');
    if (!role) throw new AppError('Akses Berita Acara ditolak', 403);
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    let pages = [];
    try {
      const baNumber = files.length ? await getNextBaNumber() : null;
      if (files.length) pages = await uploadBaAttachmentPages(files, baNumber);
      return await createBaRecordAttempt(userId, data, pages, baNumber);
    } catch (error) {
      await deleteBaAttachmentPages(pages);
      const isBaNumberConflict =
        error.name === 'SequelizeUniqueConstraintError' &&
        (error.fields?.ba_number !== undefined ||
          error.fields?.ba_number_sequence !== undefined ||
          error.errors?.some(({ path }) => ['ba_number', 'ba_number_sequence'].includes(path)));
      if (!isBaNumberConflict) throw error;
      if (attempt === 4) {
        throw new AppError('Nomor BA gagal dibuat. Silakan ajukan kembali.', 409);
      }
    }
  }
};

export const submitBaRevision = async (userId, recordId, data, files = []) => {
  const role = await userRoleRepository.findBaUserRoleByUserIdAndRole(userId, 'creator');
  if (!role) throw new AppError('Akses Berita Acara ditolak', 403);
  const existing = await repository.findBaRecordById(recordId);
  if (!existing) throw new AppError('Berita acara tidak ditemukan', 404);
  if (existing.creator_id !== userId) throw new AppError('Akses Berita Acara ditolak', 403);
  if (existing.status !== 'revision_requested') throw new AppError('BA tidak sedang menunggu revisi', 409);

  let pages = [];
  let removedImages = [];
  let result;
  try {
    if (files.length) {
      const fileNumber = existing.ba_number_sequence ?? String(existing.id).padStart(7, '0').slice(-7);
      pages = await uploadBaAttachmentPages(files, fileNumber);
    }
    result = await sequelize.transaction(async (transaction) => {
      const record = await repository.findBaRecordById(recordId, transaction);
      if (!record || record.creator_id !== userId || record.status !== 'revision_requested') {
        throw new AppError('BA tidak lagi menunggu revisi', 409);
      }
      const history = Array.isArray(record.revision_history) ? record.revision_history : [];
      const revision = history.at(-1);
      if (!revision || revision.submitted_at) throw new AppError('Permintaan revisi tidak ditemukan', 409);
      const approvals = await approvalRepository.findBaApprovalsByRecord(record.id, transaction);
      const current = approvals.find((item) => item.status === 'pending');
      if (!current || String(current.ba_approval_flow_step_id) !== String(revision.step_id)) {
        throw new AppError('Step revisi tidak sesuai', 409);
      }
      const type = await typeRepository.findBaTypeById(record.ba_type_id, transaction);
      if (!type) throw new AppError('Type BA tidak ditemukan', 404);
      validateBaFieldValues(type.fields, data.field_values);

      const images = await imageRepository.findActiveImagesBySource(
        IMAGE_SOURCE_TYPE.BA_ATTACHMENT, record.id, transaction
      );
      const retainedIds = new Set(data.retained_attachment_ids);
      const retained = images.filter((image) => retainedIds.has(String(image.id)));
      if (retained.length !== retainedIds.size) throw new AppError('Lampiran tidak sesuai dengan BA', 400);
      if (retained.length + pages.length > 100) throw new AppError('Maksimal 100 halaman lampiran', 400);
      const totalBytes = retained.reduce((sum, image) => sum + Number(image.file_size ?? 0), 0) +
        files.reduce((sum, file) => sum + file.buffer.length, 0);
      if (totalBytes > 50 * 1024 * 1024) throw new AppError('Total lampiran maksimal 50 MB', 413);
      removedImages = images.filter((item) => !retainedIds.has(String(item.id)));
      for (const image of removedImages) {
        await image.update({ deleted_at: new Date() }, { transaction });
      }
      if (pages.length) {
        await imageRepository.bulkCreateImages(pages.map((page) => ({
          source_type: IMAGE_SOURCE_TYPE.BA_ATTACHMENT,
          source_row_id: String(record.id),
          uploaded_by_id: userId,
          image_url: page.image_url,
          file_name: page.file_name,
          external_full_path: page.external_full_path,
          mime_type: page.mime_type,
          file_size: page.file_size,
          deleted_at: null,
        })), transaction);
      }
      const updatedHistory = [...history.slice(0, -1), { ...revision, submitted_at: new Date().toISOString() }];
      await record.update({ field_values: data.field_values, revision_history: updatedHistory, status: 'pending' }, { transaction });
      return { id: record.id, ba_number: record.ba_number, status: record.status };
    });
  } catch (error) {
    await deleteBaAttachmentPages(pages);
    throw error;
  }
  // Delete removed files only after their database changes have committed.
  await deleteBaAttachmentPages(removedImages);
  return result;
};

export const getBaTypeReadiness = async (typeId, userId, includeSteps = false, numberPrefix) => {
  if (!numberPrefix)
    return { is_ready: false, reason: 'Prefix nomor BA belum diatur.' };
  const flow = await flowRepository.findDefaultBaApprovalFlowByTypeId(typeId);
  if (!flow || flow.status !== 'active') {
    return { is_ready: false, reason: 'Flow default belum aktif atau belum tersedia.' };
  }
  const mapping = await mappingRepository.findDefaultBaPicMappingByFlowId(flow.id);
  if (!mapping || mapping.status !== 'active') {
    return {
      is_ready: false,
      reason: 'Mapping PIC default belum aktif atau belum tersedia.',
    };
  }
  const steps = includeSteps
    ? await mappingRepository.findBaPicMappingStepsWithUsers(mapping.id)
    : await mappingRepository.findBaPicMappingSteps(mapping.id);
  try {
    await validateBaMappingSteps(flow.id, steps);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 400) {
      return {
        is_ready: false,
        reason: 'Mapping PIC default belum lengkap atau tidak valid.',
      };
    }
    throw error;
  }
  const result = { is_ready: true, reason: null };
  if (includeSteps) {
    const flowSteps = await flowRepository.findBaApprovalFlowSteps(flow.id);
    const currentUser = await userRoleRepository.findUserById(userId);
    const namesByStep = new Map(
      steps.map((step) => [String(step.ba_approval_flow_step_id), step.user?.name ?? ''])
    );
    result.approval_steps = flowSteps.map((step) => ({
      role: step.role,
      label: step.label,
      position: step.position,
      name:
        step.role === 'creator'
          ? currentUser?.name ?? ''
          : namesByStep.get(String(step.id)) ?? '',
    }));
  }
  return result;
};

export const listAvailableBaTypes = async (userId) => {
  const roles = await userRoleRepository.findByUserId(userId);
  if (!roles.some((item) => item.role === 'creator')) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  const types = await typeRepository.findActiveBaTypes();
  return Promise.all(
    types.map(async (type) => ({
      id: type.id,
      code: type.code,
      name: type.name,
      ...(await getBaTypeReadiness(type.id, userId, false, type.number_prefix)),
    }))
  );
};

export const getAvailableBaType = async (userId, typeId) => {
  const roles = await userRoleRepository.findByUserId(userId);
  if (!roles.some((item) => item.role === 'creator')) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  const type = await typeRepository.findActiveBaTypeById(typeId);
  if (!type) throw new AppError('Type BA tidak ditemukan atau tidak aktif', 404);
  const readiness = await getBaTypeReadiness(type.id, userId, true, type.number_prefix);
  return {
    id: type.id,
    code: type.code,
    name: type.name,
    is_document_template: type.is_document_template,
    template_url: type.template_url,
    fields: type.fields,
    ...readiness,
    ...(readiness.is_ready ? { next_ba_number: `${type.number_prefix}${await getNextBaNumber()}` } : {}),
  };
};

export const getBaRecordDetail = async (userId, id) => {
  const roles = await userRoleRepository.findByUserId(userId);
  const record = await repository.findBaRecordDetail(id);
  if (!record) throw new AppError('Berita acara tidak ditemukan', 404);

  const isCreator =
    roles.some((item) => item.role === 'creator') && record.creator_id === userId;
  const isAssigned =
    roles.some((item) => item.role === 'verificator') &&
    (record.approvals ?? []).some(
      (approval) =>
        approval.flowStep?.role === 'verificator' &&
        ['pending', 'approved', 'rejected'].includes(approval.status) &&
        (approval.status !== 'pending' || ['pending', 'revision_requested'].includes(record.status)) &&
        (record.mapping?.steps ?? []).some(
          (step) =>
            String(step.ba_approval_flow_step_id) ===
              String(approval.ba_approval_flow_step_id) && step.user_id === userId
        )
    );
  if (!isCreator && !isAssigned) throw new AppError('Akses Berita Acara ditolak', 403);
  const images = await imageRepository.listActiveImagesBySource(IMAGE_SOURCE_TYPE.BA_ATTACHMENT, id);

  const approvals = [...(record.approvals ?? [])]
    .sort((a, b) => (a.flowStep?.sequence ?? 0) - (b.flowStep?.sequence ?? 0))
    .map((approval) => {
      const assignment = (record.mapping?.steps ?? []).find(
        (step) =>
          String(step.ba_approval_flow_step_id) ===
          String(approval.ba_approval_flow_step_id)
      );
      return {
        id: approval.id,
        status: approval.status,
        decided_at: approval.decided_at,
        can_request_revision: Boolean(approval.can_request_revision),
        can_reject: approval.can_reject == null ? true : Boolean(approval.can_reject),
        signature_url: approval.status === 'approved' ? approval.signature_url ?? null : null,
        step: approval.flowStep,
        pic:
          approval.flowStep?.role === 'creator'
            ? record.creator
            : (assignment?.user ?? null),
      };
    });
  return {
    id: record.id,
    ba_number: record.ba_number,
    status: record.status,
    field_values: record.field_values,
    revision_history: record.revision_history ?? [],
    created_at: record.created_at,
    updated_at: record.updated_at,
    type: record.type,
    creator: record.creator,
    approvals,
    attachments: images.map(({ id, image_url, file_name, file_size }) => ({ id, image_url, file_name, file_size })),
  };
};

export const listMyBaRecords = async (userId, view) => {
  const roles = await userRoleRepository.findByUserId(userId);
  const requiredRole = view === 'verification' ? 'verificator' : 'creator';
  if (!roles.some((item) => item.role === requiredRole)) {
    throw new AppError('Akses Berita Acara ditolak', 403);
  }
  if (view === 'mine') {
    const records = await repository.findBaRecordsByCreator(userId);
    return records.map((record) => {
      const data = typeof record.get === 'function' ? record.get({ plain: true }) : record;
      const currentApproval = data.approvals?.find(
        (approval) => approval.status === 'pending' && approval.flowStep?.role === 'verificator'
      );
      const currentPic = data.mapping?.steps?.find(
        (step) =>
          String(step.ba_approval_flow_step_id) ===
          String(currentApproval?.ba_approval_flow_step_id)
      );
      return {
        id: data.id,
        ba_number: data.ba_number,
        status: data.status,
        created_at: data.created_at,
        type: data.type,
        pending_verificator: data.status === 'pending' ? currentPic?.user?.name ?? null : null,
      };
    });
  }

  const approvals = await repository.findBaVerificationsByUser(userId);
  return approvals
    .filter(
      (approval) =>
        (approval.status !== 'pending' || ['pending', 'revision_requested'].includes(approval.record.status)) &&
        approval.record.mapping.steps.some(
          (step) =>
            String(step.ba_approval_flow_step_id) ===
            String(approval.ba_approval_flow_step_id)
        )
    )
    .map((approval) => ({
      id: approval.id,
      status: approval.status === 'pending' && approval.record.status === 'revision_requested'
        ? 'revision_requested' : approval.status,
      decided_at: approval.decided_at,
      step: approval.flowStep,
      record: {
        id: approval.record.id,
        ba_number: approval.record.ba_number,
        status: approval.record.status,
        created_at: approval.record.created_at,
        type: approval.record.type,
        creator: approval.record.creator,
      },
    }));
};
