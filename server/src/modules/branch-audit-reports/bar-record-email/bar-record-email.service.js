import * as recordRepository from '#modules/branch-audit-reports/bar-record/bar-record.repository';
import { AppError } from '#shared/errors/app.error';
import { sendMail } from '#shared/utils/send-mail';

import * as repository from './bar-record-email.repository.js';
import { recordEmailSchema } from './bar-record-email.validation.js';

async function checkAccess(userId, recordId) {
  const record = await recordRepository.findRecord(recordId);
  if (!record) throw new AppError('Laporan audit tidak ditemukan', 404);
  const roles = await recordRepository.findUserRoles(userId);
  const isAuditor = record.auditor_id === userId && roles.some((item) => item.role.code === 'auditor');
  const isReviewer = roles.some((item) => item.role.code === 'pic_auditor');
  if (!isAuditor && !isReviewer) throw new AppError('Akses email laporan ditolak', 403);
  if (record.status !== 'COMPLETED') throw new AppError('Laporan belum selesai', 409);
}

function toEmailHtml(text) {
  const escaped = text.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
  return `<div style="font-family:Arial,sans-serif;line-height:1.5">${escaped.replace(/\r\n|\r|\n/g, '<br>')}</div>`;
}

export const listRecordEmails = async (userId, recordId) => {
  await checkAccess(userId, recordId);
  return repository.findEmails(recordId);
};

export const sendRecordEmail = async (userId, recordId, input) => {
  await checkAccess(userId, recordId);
  const { recipients, subject, body_text } = recordEmailSchema.parse(input);
  const bodyHtml = toEmailHtml(body_text);
  const entry = await repository.createEmail({
    record_id: recordId, sender_id: userId, recipients, subject,
    body_html: bodyHtml, status: 'PENDING',
  });

  let result;
  try {
    result = await sendMail({ email: recipients, subject, message: bodyHtml });
  } catch {
    await entry.update({ status: 'FAILED' });
    throw new AppError('Pengiriman SMTP gagal. Periksa riwayat sebelum mencoba lagi.', 502);
  }
  if (result.rejected?.length || result.accepted?.length !== recipients.length) {
    await entry.update({ status: 'FAILED' });
    throw new AppError(
      result.accepted?.length
        ? 'Sebagian penerima diterima SMTP. Periksa penerima sebelum mengirim ulang.'
        : 'SMTP menolak pengiriman email.',
      502
    );
  }
  await entry.update({ status: 'SENT', sent_at: new Date() });
  return entry;
};
