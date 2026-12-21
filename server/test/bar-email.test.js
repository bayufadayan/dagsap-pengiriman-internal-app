import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import nodemailer from 'nodemailer';

import db from '#database/models/index';
import { listRecordEmails, sendRecordEmail } from '#modules/branch-audit-reports/bar-record-email/bar-record-email.service';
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
});

test('PIC Auditor tidak boleh mengirim atau melihat riwayat email', async () => {
  setupAccess('pic_auditor');
  await assert.rejects(sendRecordEmail('radit', 1, payload), /akses/i);
  await assert.rejects(listRecordEmails('radit', 1), /akses/i);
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
  const parsed = recordEmailSchema.parse({ ...payload, recipients: ['Andre@example.com', 'andre@example.com'] });
  assert.deepEqual(parsed.recipients, ['andre@example.com']);
  assert.equal(recordEmailSchema.safeParse({ ...payload, recipients: ['invalid'] }).success, false);
  assert.equal(recordEmailSchema.safeParse({ ...payload, body_text: '  ' }).success, false);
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
