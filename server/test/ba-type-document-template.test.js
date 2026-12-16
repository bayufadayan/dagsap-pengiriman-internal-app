import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { createBaType, patchBaType } from '#modules/berita-acara/ba-type/ba-type.service';

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const originalDeleteUrl = process.env.SDEE_DELETE_URL;

afterEach(() => {
  mock.restoreAll();
  if (originalDeleteUrl === undefined) delete process.env.SDEE_DELETE_URL;
  else process.env.SDEE_DELETE_URL = originalDeleteUrl;
});

test('Type formulir dapat dibuat tanpa file Word', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.AdminActionLog, 'create', async (values) => values);
  mock.method(db.BaType, 'create', async (values) => ({ id: '1', ...values }));
  const result = await createBaType({ id: 'admin' }, {
    code: 'FORM', name: 'Formulir', fields: [], is_document_template: false,
  });
  assert.equal(result.template_path, null);
  assert.equal(result.is_document_template, false);
});

test('ganti template menghapus file lama setelah transaksi berhasil', async () => {
  let committed = false;
  const item = {
    id: '1', is_document_template: true, template_path: 'old.docx',
    async update(values) { Object.assign(this, values); return this; },
  };
  mock.method(db.sequelize, 'transaction', async (callback) => {
    const result = await callback(transaction);
    committed = true;
    return result;
  });
  mock.method(db.AdminActionLog, 'create', async (values) => values);
  mock.method(db.BaType, 'findByPk', async () => item);
  mock.method(db.BaType, 'count', async () => 0);
  mock.method(db.ImageManagement, 'findOne', async () => ({ id: '2', file_name: 'new.docx' }));
  mock.method(db.ImageManagement, 'findAll', async () => [
    { id: '1', file_name: 'old.docx' }, { id: '2', file_name: 'new.docx' },
  ]);
  mock.method(db.ImageManagement, 'update', async () => [1]);
  process.env.SDEE_DELETE_URL = 'https://sdee.example/delete';
  const requests = [];
  mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(committed, true);
    requests.push([url, options.method]);
    return { ok: true, json: async () => null };
  });
  const result = await patchBaType({ id: 'admin' }, '1', {
    is_document_template: true, image_management_id: '2',
  });
  assert.equal(result.template_path, 'new.docx');
  assert.deepEqual(requests, [['https://sdee.example/delete/old.docx', 'DELETE']]);
  assert.equal(result.cleanup_warning, undefined);
});

test('gagal hapus SDEE tidak membatalkan Type yang sudah disimpan', async () => {
  const item = {
    id: '1', is_document_template: true, template_path: 'old.docx',
    async update(values) { Object.assign(this, values); return this; },
  };
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.AdminActionLog, 'create', async (values) => values);
  mock.method(db.BaType, 'findByPk', async () => item);
  mock.method(db.BaType, 'count', async () => 0);
  mock.method(db.ImageManagement, 'findAll', async () => [{ id: '1', file_name: 'old.docx' }]);
  const markDeleted = mock.method(db.ImageManagement, 'update', async () => [1]);
  process.env.SDEE_DELETE_URL = 'https://sdee.example/delete';
  mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const result = await patchBaType({ id: 'admin' }, '1', { is_document_template: false });
  assert.equal(result.template_path, null);
  assert.equal(result.is_document_template, false);
  assert.match(result.cleanup_warning, /belum berhasil dihapus/);
  assert.equal(markDeleted.mock.callCount(), 0);
});
