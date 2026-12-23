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
  if (!isAuditor) throw new AppError('Akses email laporan ditolak', 403);
  if (record.status !== 'COMPLETED') throw new AppError('Laporan belum selesai', 409);
  return record;
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function toEmailHtml(text) {
  const markup = /\*\*[^*\r\n]+\*\*|https?:\/\/[^\s<>"']+/gi;
  const lines = text.split(/\r\n|\r|\n/).map((line) => {
    let result = '';
    let offset = 0;
    for (const match of line.matchAll(markup)) {
      result += escapeHtml(line.slice(offset, match.index));
      const token = match[0];
      if (token.startsWith('**')) result += `<strong>${escapeHtml(token.slice(2, -2))}</strong>`;
      else {
        const url = escapeHtml(token);
        result += `<a href="${url}">${url}</a>`;
      }
      offset = match.index + token.length;
    }
    return result + escapeHtml(line.slice(offset));
  });
  return `<div style="font-family:Arial,sans-serif;line-height:1.5">${lines.join('<br>')}</div>`;
}

export const listRecordEmailRecipients = async (userId, recordId) => {
  const record = await checkAccess(userId, recordId);
  const [sections, responses, review] = await Promise.all([
    recordRepository.findRecordSections(recordId),
    recordRepository.findRecordResponses(recordId),
    recordRepository.findRecordReview(recordId),
  ]);
  const ids = [record.auditor_id];
  for (const section of sections) {
    const response = responses.find((item) => item.submitted_at && item.id === section.response_id);
    if (response) ids.push(response.user_id);
  }
  if (review?.reviewer_id) ids.push(review.reviewer_id);
  const uniqueIds = [...new Set(ids.filter(Boolean))];
  const users = await repository.findUsers(uniqueIds);
  return uniqueIds.map((id) => users.find((user) => user.id === id)).filter(Boolean);
};

export const listRecordEmails = async (userId, recordId) => {
  await checkAccess(userId, recordId);
  return repository.findEmails(recordId);
};

export const sendRecordEmail = async (userId, recordId, input) => {
  await checkAccess(userId, recordId);
  const { recipients, cc_recipients, subject, body_text } = recordEmailSchema.parse(input);
  const bodyHtml = toEmailHtml(body_text);
  const entry = await repository.createEmail({
    record_id: recordId, sender_id: userId, recipients, cc_recipients, subject,
    body_html: bodyHtml, status: 'PENDING',
  });

  let result;
  try {
    result = await sendMail({ email: recipients, cc: cc_recipients, subject, message: bodyHtml });
  } catch {
    await entry.update({ status: 'FAILED' });
    throw new AppError('Pengiriman SMTP gagal. Periksa riwayat sebelum mencoba lagi.', 502);
  }
  if (result.rejected?.length || result.accepted?.length !== recipients.length + cc_recipients.length) {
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
