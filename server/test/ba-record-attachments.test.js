import assert from 'node:assert/strict';
import { afterEach, test, mock } from 'node:test';

import db from '#database/models/index';
import { createBaRecord, getBaRecordDetail } from '#modules/berita-acara/ba-record/ba-record.service';
import {
  validateBaAttachmentPages,
  uploadBaAttachmentPages,
} from '#modules/berita-acara/ba-record/ba-record-attachments.service';

const png = (size = 8) => ({
  originalname: 'lampiran.png',
  mimetype: 'image/png',
  size,
  buffer: Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), Buffer.alloc(size - 8)]),
});

const originalEnv = Object.fromEntries(
  ['SDEE_UPLOAD_URL', 'SDEE_VIEW_URL', 'SDEE_VIEW_TOKEN', 'SDEE_DELETE_URL'].map((key) => [key, process.env[key]])
);
afterEach(() => {
  mock.restoreAll();
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('validasi halaman memeriksa isi, ukuran, dan jumlah', () => {
  assert.doesNotThrow(() => validateBaAttachmentPages([png()]));
  assert.throws(() => validateBaAttachmentPages([{ ...png(), buffer: Buffer.from('bukan gambar') }]), /gambar/i);
  assert.throws(() => validateBaAttachmentPages([png(5 * 1024 * 1024 + 1)]), /5 MB/);
  assert.throws(() => validateBaAttachmentPages(Array(101).fill(png())), /100/);
  assert.throws(() => validateBaAttachmentPages(Array(11).fill(png(5 * 1024 * 1024))), /50 MB/);
});

test('upload yang gagal membersihkan halaman yang sudah tersimpan', async () => {
  Object.assign(process.env, {
    SDEE_UPLOAD_URL: 'https://storage.test/upload',
    SDEE_VIEW_URL: 'https://storage.test/view',
    SDEE_VIEW_TOKEN: 'test',
    SDEE_DELETE_URL: 'https://storage.test/delete',
  });
  const deleted = [];
  let uploads = 0;
  mock.method(globalThis, 'fetch', async (url, options) => {
    if (options.method === 'DELETE') {
      deleted.push(url);
      return new Response('{}', { status: 200 });
    }
    uploads += 1;
    if (uploads === 2) return new Response('{}', { status: 502 });
    return new Response(JSON.stringify({ status: 'success', data: { file: `page-${uploads}.png` } }));
  });
  await assert.rejects(uploadBaAttachmentPages([png(), png()], '2600124'));
  assert.equal(deleted.length, 1);
});

test('nama lampiran memakai nomor BA, urutan halaman, dan empat karakter alfanumerik', async () => {
  Object.assign(process.env, {
    SDEE_UPLOAD_URL: 'https://storage.test/upload',
    SDEE_VIEW_URL: 'https://storage.test/view',
    SDEE_VIEW_TOKEN: 'test',
  });
  const names = [];
  mock.method(globalThis, 'fetch', async (url, options) => {
    const name = options.body.get('file').name;
    names.push(name);
    return new Response(JSON.stringify({ status: 'success', data: { file: name } }));
  });
  await uploadBaAttachmentPages([png(), png()], '2600124');
  assert.match(names[0], /^ba-2600124-lampiran-001-[A-Z0-9]{4}\.png$/);
  assert.match(names[1], /^ba-2600124-lampiran-002-[A-Z0-9]{4}\.png$/);
});

test('pengajuan menyimpan halaman sesuai urutan dalam transaksi record', async () => {
  Object.assign(process.env, {
    SDEE_UPLOAD_URL: 'https://storage.test/upload',
    SDEE_VIEW_URL: 'https://storage.test/view',
    SDEE_VIEW_TOKEN: 'test',
    SDEE_DELETE_URL: 'https://storage.test/delete',
  });
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BaUserRole, 'findOne', async () => ({ role: 'creator' }));
  mock.method(db.User, 'findByPk', async () => ({ is_active: true, signature_url: 'signature' }));
  mock.method(db.BaType, 'findByPk', async () => ({ id: '1', status: 'active', number_prefix: 'BA/PT.DEE/FAT/', fields: [] }));
  mock.method(db.BaApprovalFlow, 'findOne', async () => ({ id: '2' }));
  mock.method(db.BaApprovalFlow, 'findByPk', async () => ({ id: '2', status: 'active', is_default: true }));
  mock.method(db.BaPicMapping, 'findOne', async () => ({ id: '3' }));
  mock.method(db.BaPicMapping, 'findByPk', async () => ({ id: '3', status: 'active', is_default: true }));
  mock.method(db.BaPicMappingStep, 'findAll', async () => []);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => [{ id: '4', sequence: 1, role: 'creator' }]);
  mock.method(db.BaRecord, 'findAll', async () => []);
  mock.method(db.BaRecord, 'create', async (values) => ({ id: '6', ...values }));
  mock.method(db.BaApproval, 'bulkCreate', async (values) => values);
  const images = mock.method(db.ImageManagement, 'bulkCreate', async (values) => values);
  mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    status: 'success', data: { file: 'page.png' },
  })));
  await createBaRecord('bayu', { ba_type_id: '1', field_values: {} }, [png()]);
  const [rows, options] = images.mock.calls[0].arguments;
  assert.equal(rows[0].source_type, 'ba_attachment');
  assert.equal(rows[0].source_row_id, '6');
  assert.equal(options.transaction, transaction);
});

test('detail menolak akses sebelum mengambil lampiran', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => []);
  mock.method(db.BaRecord, 'findByPk', async () => ({ id: '1', creator_id: 'other', approvals: [] }));
  const images = mock.method(db.ImageManagement, 'findAll', async () => []);
  await assert.rejects(getBaRecordDetail('bayu', '1'), (error) => error.statusCode === 403);
  assert.equal(images.mock.callCount(), 0);
});
