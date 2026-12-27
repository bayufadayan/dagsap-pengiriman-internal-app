import sequelize from '#config/db.config';
import { findSignatureById } from '#modules/user/user.repository';
import { AppError } from '#shared/errors/app.error';

import * as recordRepository from '../ba-record/ba-record.repository.js';
import * as userRoleRepository from '../ba-user-role/ba-user-role.repository.js';
import * as repository from './ba-approval.repository.js';

export const decideBaApproval = (userId, approvalId, decision) =>
  sequelize.transaction(async (transaction) => {
    const existing = await repository.findBaApprovalById(approvalId);
    if (!existing) throw new AppError('Approval BA tidak ditemukan', 404);
    const record = await recordRepository.findBaRecordById(
      existing.ba_record_id,
      transaction
    );
    if (!record) throw new AppError('Berita acara tidak ditemukan', 404);
    const approval = await repository.findBaApprovalById(approvalId, transaction);
    if (!approval) throw new AppError('Approval BA tidak ditemukan', 404);
    const role = await userRoleRepository.findBaUserRoleByUserIdAndRole(
      userId,
      'verificator',
      transaction
    );
    if (!role) throw new AppError('Akses Berita Acara ditolak', 403);
    const assignment = await repository.findBaPicAssignment(
      record.ba_pic_mapping_id,
      approval.ba_approval_flow_step_id,
      userId,
      transaction
    );
    const approvals = await repository.findBaApprovalsByRecord(record.id, transaction);
    const current = approvals.find((item) => String(item.id) === String(approval.id));
    if (!assignment || current?.flowStep?.role !== 'verificator')
      throw new AppError('Anda bukan PIC pada step ini', 403);
    if (
      record.status !== 'pending' ||
      approval.status !== 'pending' ||
      approvals.find((item) => item.status === 'pending')?.id.toString() !==
        approval.id.toString()
    ) {
      throw new AppError('Approval sudah diproses atau belum menjadi giliran', 409);
    }
    const earlier = approvals.filter(
      (item) => item.flowStep.sequence < current.flowStep.sequence
    );
    if (earlier.some((item) => item.status !== 'approved'))
      throw new AppError('Step sebelumnya belum selesai', 409);
    let signatureUrl = null;
    if (decision === 'approved') {
      const user = await findSignatureById(userId, transaction);
      if (!user?.is_active || !user.signature_url) {
        throw new AppError('Isi tanda tangan di Profil sebelum menyetujui BA.', 400);
      }
      signatureUrl = user.signature_url;
    }
    await repository.updateBaApproval(
      approval,
      { status: decision, decided_at: new Date(), signature_url: signatureUrl },
      transaction
    );
    if (decision === 'rejected') {
      for (const laterApproval of approvals.filter(
        (item) =>
          item.flowStep.sequence > current.flowStep.sequence &&
          ['waiting', 'pending'].includes(item.status)
      )) {
        await repository.updateBaApproval(
          laterApproval,
          { status: 'rejected' },
          transaction
        );
      }
      await repository.updateBaRecord(record, { status: 'rejected' }, transaction);
    } else {
      const next = approvals.find(
        (item) =>
          item.flowStep.sequence > current.flowStep.sequence && item.status === 'waiting'
      );
      if (next) await repository.updateBaApproval(next, { status: 'pending' }, transaction);
      else await repository.updateBaRecord(record, { status: 'approved' }, transaction);
    }
    return {
      id: approval.id,
      ba_record_id: record.id,
      status: decision,
      record_status: record.status,
    };
  });
