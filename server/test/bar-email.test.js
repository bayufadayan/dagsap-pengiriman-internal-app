import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import nodemailer from 'nodemailer';

import db from '#database/models/index';
import { listRecordEmailRecipients, listRecordEmails, sendRecordEmail } from '#modules/branch-audit-reports/bar-record-email/bar-record-email.service';
import { recordEmailSchema } from '#modules/branch-audit-reports/bar-record-email/bar-record-email.validation';

afterEach(() => mock.restoreAll());

const payload = { recipients: ['andre@example.com'], subject: 'Audit Bogor', body_text: '1. Kas\n2. Stok' };

function setupAccess(role = 'auditor', status = 'COMPLETED') {
  mock.method(db.BarRecord, 'findByPk', async () => ({ id: 1, auditor_id: 'bayu', status }));
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: role } }]);
}

test('PIC section tidak boleh mengakses email laporan', async () => {
  setupAccess('pic_stock');
  await assert.rejects(sendRecordEmail('andre', 1, payload), /akses/i);
  await assert.rejects(listRecordEmails('andre', 1), /akses/i);
  await assert.rejects(listRecordEmailRecipients('andre', 1), /akses/i);
});

test('PIC Auditor tidak boleh mengirim atau melihat riwayat email', async () => {
  setupAccess('pic_auditor');
  await assert.rejects(sendRecordEmail('radit', 1, payload), /akses/i);
  await assert.rejects(listRecordEmails('radit', 1), /akses/i);
  await assert.rejects(listRecordEmailRecipients('radit', 1), /akses/i);
});

test('laporan belum selesai tidak dapat dikirim', async () => {
  setupAccess('auditor', 'DRAFT');
  await assert.rejects(sendRecordEmail('bayu', 1, payload), /selesai/i);
});

test('auditor lain tidak dapat mengirim laporan', async () => {
  setupAccess();
  await assert.rejects(sendRecordEmail('lain', 1, payload), /akses/i);
});

test('validasi alamat, subjek, isi dan deduplikasi penerima', () => {
  const parsed = recordEmailSchema.parse({ ...payload, recipients: ['Andre@example.com', 'andre@example.com'],
    cc_recipients: ['andre@example.com', 'Rina@example.com', 'rina@example.com'] });
  assert.deepEqual(parsed.recipients, ['andre@example.com']);
  assert.deepEqual(parsed.cc_recipients, ['rina@example.com']);
  assert.equal(recordEmailSchema.safeParse({ ...payload, recipients: ['invalid'] }).success, false);
  assert.equal(recordEmailSchema.safeParse({ ...payload, cc_recipients: ['invalid'] }).success, false);
  assert.equal(recordEmailSchema.safeParse({ ...payload, body_text: '  ' }).success, false);
  const tooManyCc = Array.from({ length: 50 }, (_, index) => `cc${index}@example.com`);
  assert.equal(recordEmailSchema.safeParse({ ...payload, cc_recipients: tooManyCc }).success, false);
});

test('penerima otomatis mencakup auditor, PIC yang menanggapi dan reviewer tanpa duplikasi', async () => {
  setupAccess();
  mock.method(db.BarRecordSection, 'findAll', async () => [
    { response_id: 3 }, { response_id: 3 }, { response_id: 4 },
  ]);
  mock.method(db.BarRecordResponse, 'findAll', async () => [
    { id: 3, user_id: 'andre', submitted_at: new Date() },
    { id: 4, user_id: 'rina', submitted_at: new Date() },
    { id: 5, user_id: 'draft', submitted_at: null },
  ]);
  mock.method(db.BarRecordReview, 'findOne', async () => ({ reviewer_id: 'radit' }));
  const findUsers = mock.method(db.User, 'findAll', async () => [
    { id: 'bayu', name: 'Bayu', email: 'bayu@example.test' },
    { id: 'andre', name: 'Andre', email: null },
    { id: 'rina', name: 'Rina', email: 'rina@example.test' },
    { id: 'radit', name: 'Radit', email: 'radit@example.test' },
  ]);
  const recipients = await listRecordEmailRecipients('bayu', 1);
  assert.deepEqual(recipients.map((user) => user.id), ['bayu', 'andre', 'rina', 'radit']);
  assert.equal(recipients[1].email, null);
  assert.equal(findUsers.mock.callCount(), 1);
});

test('pengiriman menyimpan isi HTML aman dan status SMTP', async () => {
  setupAccess();
  const entry = { id: 3, async update(data) { Object.assign(this, data); return this; } };
  const create = mock.method(db.BarRecordEmail, 'create', async (data) => {
    Object.assign(entry, data);
    return entry;
  });
  const send = mock.fn(async () => ({ accepted: payload.recipients, rejected: [] }));
  mock.method(nodemailer, 'createTransport', () => ({ sendMail: send }));
  await sendRecordEmail('bayu', 1, { ...payload, body_text: '1. <kas>\n2. stok' });
  assert.equal(create.mock.calls[0].arguments[0].status, 'PENDING');
  assert.equal(entry.status, 'SENT');
  assert.match(entry.body_html, /&lt;kas&gt;/);
  assert.match(entry.body_html, /<br\s*\/?>/);
  assert.equal(send.mock.callCount(), 1);
});

test('email mengirim CC dan merender tebal serta tautan tanpa menjalankan HTML', async () => {
  setupAccess();
  const entry = { id: 3, async update(data) { Object.assign(this, data); return this; } };
  mock.method(db.BarRecordEmail, 'create', async (data) => Object.assign(entry, data));
  const send = mock.fn(async () => ({ accepted: ['andre@example.com', 'rina@example.com'], rejected: [] }));
  mock.method(nodemailer, 'createTransport', () => ({ sendMail: send }));
  await sendRecordEmail('bayu', 1, { ...payload, cc_recipients: ['rina@example.com'],
    body_text: '**Kas <operasional>**\n<script>bahaya</script>\nhttps://example.test/apps/laporan-audit/1#bar-attachment-4' });
  assert.deepEqual(entry.cc_recipients, ['rina@example.com']);
  assert.deepEqual(send.mock.calls[0].arguments[0].cc, ['rina@example.com']);
  assert.match(entry.body_html, /<strong>Kas &lt;operasional&gt;<\/strong>/);
  assert.match(entry.body_html, /&lt;script&gt;bahaya&lt;\/script&gt;/);
  assert.match(entry.body_html, /<a href="https:\/\/example\.test\/apps\/laporan-audit\/1#bar-attachment-4">/);
  assert.equal(entry.status, 'SENT');
});

test('penolakan sebagian CC dicatat sebagai gagal', async () => {
  setupAccess();
  const entry = { async update(data) { Object.assign(this, data); return this; } };
  mock.method(db.BarRecordEmail, 'create', async (data) => Object.assign(entry, data));
  mock.method(nodemailer, 'createTransport', () => ({ sendMail: async () => ({
    accepted: ['andre@example.com'], rejected: ['rina@example.com'],
  }) }));
  await assert.rejects(sendRecordEmail('bayu', 1, { ...payload, cc_recipients: ['rina@example.com'] }), /sebagian/i);
  assert.equal(entry.status, 'FAILED');
});

test('kegagalan dan penerimaan sebagian tercatat sebagai gagal', async () => {
  setupAccess();
  const entry = { id: 3, async update(data) { Object.assign(this, data); return this; } };
  mock.method(db.BarRecordEmail, 'create', async (data) => Object.assign(entry, data));
  mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async () => ({ accepted: ['andre@example.com'], rejected: ['rina@example.com'] }),
  }));
  await assert.rejects(sendRecordEmail('bayu', 1, {
    ...payload, recipients: ['andre@example.com', 'rina@example.com'],
  }), /sebagian/i);
  assert.equal(entry.status, 'FAILED');
});

test('kesalahan koneksi SMTP tercatat tanpa membocorkan detail koneksi', async () => {
  setupAccess();
  const entry = { async update(data) { Object.assign(this, data); return this; } };
  mock.method(db.BarRecordEmail, 'create', async (data) => Object.assign(entry, data));
  mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async () => { throw new Error('SMTP connection details'); },
  }));
  await assert.rejects(sendRecordEmail('bayu', 1, payload), /pengiriman SMTP gagal/i);
  assert.equal(entry.status, 'FAILED');
  assert.equal(entry.sent_at, undefined);
});
