import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import {
  deleteBarAttachment,
  uploadBarAttachment,
  validateBarAttachment,
} from '#modules/branch-audit-reports/bar-record/bar-record-attachments.service';

const originalEnv = { ...process.env };
afterEach(() => {
  mock.restoreAll();
  for (const key of ['SDEE_UPLOAD_URL', 'SDEE_VIEW_URL', 'SDEE_VIEW_TOKEN', 'SDEE_DELETE_URL']) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

const pdf = { originalname: 'Bukti audit.pdf', buffer: Buffer.from('%PDF-1.7 test') };
const transaction = { LOCK: { UPDATE: 'UPDATE' } };

function mockDraft(status = 'DRAFT', auditor = 'bayu') {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => ({ auditor_id: auditor, status }));
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [{ id: 7 }]);
}

test('validasi format dokumen pendukung memeriksa ekstensi dan isi', () => {
  assert.equal(validateBarAttachment(pdf).mimeType, 'application/pdf');
  for (const [extension, entry] of [['docx', 'word/document.xml'], ['xlsx', 'xl/workbook.xml']]) {
    const file = { originalname: `bukti.${extension}`, buffer: Buffer.concat([
      Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from(entry),
    ]) };
    assert.equal(validateBarAttachment(file).extension, extension);
  }
  assert.throws(() => validateBarAttachment({ ...pdf, originalname: 'bukti.exe' }), /harus berupa/);
  assert.throws(() => validateBarAttachment({ ...pdf, buffer: Buffer.from('not a PDF') }), /harus berupa/);
  assert.throws(() => validateBarAttachment({ ...pdf, originalname: 'x.constructor' }), /harus berupa/);
  assert.throws(() => validateBarAttachment({ ...pdf, buffer: Buffer.alloc(10 * 1024 * 1024 + 1) }), /maksimal/);
});

test('upload menyimpan nama asli dan menghubungkan file ke section draft', async () => {
  mockDraft();
  Object.assign(process.env, {
    SDEE_UPLOAD_URL: 'https://storage.test/upload',
    SDEE_VIEW_URL: 'https://storage.test/view',
    SDEE_VIEW_TOKEN: 'test',
    SDEE_DELETE_URL: 'https://storage.test/delete',
  });
  mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    status: 'success', data: { file: 'stored.pdf' },
  })));
  const create = mock.method(db.ImageManagement, 'create', async (data) => ({ id: 12, ...data }));
  const result = await uploadBarAttachment('bayu', 1, 7, pdf);
  assert.equal(result.file_name, 'Bukti audit.pdf');
  assert.equal(create.mock.calls[0].arguments[0].source_row_id, '7');
  assert.equal(create.mock.calls[0].arguments[0].source_type, 'bar_section_attachment');
});

test('lampiran hanya dapat diubah oleh auditor pemilik saat draft', async () => {
  mockDraft('COMPLETED');
  await assert.rejects(deleteBarAttachment('bayu', 1, 7, 12), /sudah dikunci/);
});

test('lampiran section lain tidak dapat dihapus', async () => {
  mockDraft();
  await assert.rejects(deleteBarAttachment('bayu', 1, 8, 12), /Section tidak termasuk/);
});

test('auditor lain tidak dapat menghapus lampiran draft', async () => {
  mockDraft('DRAFT', 'auditor-lain');
  await assert.rejects(deleteBarAttachment('bayu', 1, 7, 12), /Akses auditor ditolak/);
});
