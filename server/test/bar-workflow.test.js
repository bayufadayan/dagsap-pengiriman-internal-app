import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { hasImageReferences } from '#modules/admin/support/support.repository';
import {
  completeRecord,
  getRecord,
  saveResponse,
  submitRecord,
  submitReview,
} from '#modules/branch-audit-reports/bar-record/bar-record.service';

beforeEach(() => mock.method(db.BarRoleViewRole, 'findAll', async () => []));
afterEach(() => mock.restoreAll());

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const model = (values) => ({
  ...values,
  async update(data) {
    Object.assign(this, data);
    return this;
  },
});

test('auditor tidak dapat submit jika salah satu section belum lengkap', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () =>
    model({
      auditor_id: 'bayu',
      status: 'DRAFT',
      location_id: 'bogor',
      start_visit_date: '2026-12-11',
      end_visit_date: '2026-12-13',
    })
  );
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [
    { report: 'Report', recommendation: '' },
  ]);

  await assert.rejects(submitRecord('bayu', 1), /wajib diisi/);
});

test('satu tanggapan PIC menghubungkan semua section yang belum ditanggapi', async () => {
  const record = model({ status: 'WAITING_RESPONSE' });
  const sections = [
    model({ response_role_id: 1, response_id: null }),
    model({ response_role_id: 1, response_id: null }),
  ];
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1, area: 'all' }]);
  mock.method(db.BarRecordSection, 'findAll', async () => sections);
  mock.method(db.BarRecordResponse, 'findOne', async () => null);
  const response = model({ id: 9 });
  mock.method(db.BarRecordResponse, 'create', async () => response);
  mock.method(db.User, 'findByPk', async () => ({ signature_url: 'https://example.test/sign.png' }));

  await saveResponse('andre', 1, 'Ditindaklanjuti', true);
  assert.equal(response.signature_url, 'https://example.test/sign.png');
  assert.deepEqual(
    sections.map((item) => item.response_id),
    [9, 9]
  );
  assert.equal(record.status, 'WAITING_REVIEW');
  await assert.rejects(
    saveResponse('komeng', 1, 'Tanggapan lain', true),
    /tidak menunggu tanggapan/
  );
});

test('hanya auditor pemilik dapat melakukan final submit', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () =>
    model({ auditor_id: 'bayu', status: 'WAITING_FINAL_SUBMIT' })
  );
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  await assert.rejects(completeRecord('andre', 1), /Akses auditor ditolak/);
});

test('PIC hanya melihat section yang sesuai dan dapat merespons jika belum ditanggapi', async () => {
  mock.method(db.BarRecord, 'findByPk', async () => ({
    auditor_id: 'bayu', status: 'WAITING_RESPONSE',
    get: () => ({ id: 1, status: 'WAITING_RESPONSE' }),
  }));
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1, area: 'all', role: { code: 'pic_stock' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [
    { id: 1, response_role_id: 1, response_id: null },
    { id: 2, response_role_id: 2, response_id: null },
  ]);
  mock.method(db.BarRecordResponse, 'findAll', async () => []);
  mock.method(db.ImageManagement, 'findAll', async () => [
    { id: 10, source_row_id: '1', original_file_name: 'bukti.pdf', mime_type: 'application/pdf' },
    { id: 11, source_row_id: '2', original_file_name: 'rahasia.pdf', mime_type: 'application/pdf' },
  ]);

  const result = await getRecord('andre', 1);
  assert.deepEqual(result.sections.map((item) => item.id), [1]);
  assert.deepEqual(result.sections[0].attachments.map((item) => item.file_name), ['bukti.pdf']);
  assert.equal(result.can_respond, true);
  assert.equal(result.can_export_pdf, false);
});

test('PDF hanya tersedia untuk laporan selesai dengan akses penuh', async () => {
  let status = 'DRAFT';
  let code = 'auditor';
  mock.method(db.BarRecord, 'findByPk', async () => ({
    auditor_id: 'bayu', status, get: () => ({ id: 1, status }),
  }));
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1, area: 'all', role: { code } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [{ id: 1, response_role_id: 1 }]);
  mock.method(db.BarRecordResponse, 'findAll', async () => []);
  mock.method(db.BarRecordReview, 'findOne', async () => null);
  mock.method(db.ImageManagement, 'findAll', async () => []);
  assert.equal((await getRecord('bayu', 1)).can_export_pdf, false);
  status = 'COMPLETED';
  assert.equal((await getRecord('bayu', 1)).can_export_pdf, true);
  code = 'pic_stock';
  assert.equal((await getRecord('andre', 1)).can_export_pdf, false);
  code = 'pic_auditor';
  assert.equal((await getRecord('radit', 1)).can_export_pdf, true);
});

test('final submit menyimpan snapshot tanda tangan auditor bila tersedia', async () => {
  const record = model({ auditor_id: 'bayu', status: 'WAITING_FINAL_SUBMIT' });
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  const signature = mock.method(db.User, 'findByPk', async () => ({ signature_url: 'https://example.test/sign.png' }));
  await completeRecord('bayu', 1);
  assert.equal(record.auditor_signature_url, 'https://example.test/sign.png');
  assert.equal(signature.mock.callCount(), 1);
});

test('final submit ditolak tanpa tanda tangan', async () => {
  const record = model({ auditor_id: 'bayu', status: 'WAITING_FINAL_SUBMIT' });
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  mock.method(db.User, 'findByPk', async () => ({ signature_url: null }));
  await assert.rejects(completeRecord('bayu', 1), /tanda tangan/i);
  assert.equal(record.status, 'WAITING_FINAL_SUBMIT');
});

test('PIC tidak bisa mengirim tanggapan tanpa tanda tangan tetapi bisa menyimpan draft', async () => {
  const record = model({ status: 'WAITING_RESPONSE' });
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1, area: 'all' }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [model({ response_role_id: 1, response_id: null })]);
  mock.method(db.BarRecordResponse, 'findOne', async () => null);
  mock.method(db.BarRecordResponse, 'create', async () => model({ id: 9 }));
  mock.method(db.User, 'findByPk', async () => ({ signature_url: null }));
  await saveResponse('andre', 1, 'Draft', false);
  await assert.rejects(saveResponse('andre', 1, 'Tanggapan', true), /tanda tangan/i);
  assert.equal(record.status, 'WAITING_RESPONSE');
});

test('review membutuhkan tanda tangan dan menyimpan salinannya', async () => {
  const record = model({ status: 'WAITING_REVIEW' });
  let signature = null;
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'pic_auditor' } }]);
  mock.method(db.User, 'findByPk', async () => ({ signature_url: signature }));
  const create = mock.method(db.BarRecordReview, 'create', async (data) => data);
  await assert.rejects(submitReview('reviewer', 1, 'Review'), /tanda tangan/i);
  signature = 'https://example.test/reviewer.png';
  await submitReview('reviewer', 1, 'Review');
  assert.equal(create.mock.calls[0].arguments[0].signature_url, signature);
  assert.equal(record.status, 'WAITING_FINAL_SUBMIT');
});

test('tanda tangan lama yang dipakai laporan BAR tidak dapat dihapus dari galeri', async () => {
  const count = mock.method(db.BarRecord, 'count', async () => 1);
  const image = { source_type: 'user_signature', source_row_id: null, image_url: 'https://example.test/sign.png' };
  assert.equal(await hasImageReferences(image, transaction), true);
  assert.deepEqual(count.mock.calls[0].arguments[0].where, { auditor_signature_url: image.image_url });
});

test('tanda tangan tanggapan atau review yang sudah dipakai tidak dapat dihapus dari galeri', async () => {
  mock.method(db.BarRecord, 'count', async () => 0);
  let responseCount = 1;
  mock.method(db.BarRecordResponse, 'count', async () => responseCount);
  mock.method(db.BarRecordReview, 'count', async () => 1);
  const image = { source_type: 'user_signature', source_row_id: null, image_url: 'https://example.test/sign.png' };
  assert.equal(await hasImageReferences(image, transaction), true);
  responseCount = 0;
  assert.equal(await hasImageReferences(image, transaction), true);
});
