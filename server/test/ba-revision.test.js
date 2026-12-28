import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { afterEach, mock, test } from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';

import db from '#database/models/index';
import approvalRouter from '#modules/berita-acara/ba-approval/ba-approval.route';
import { decideBaApproval } from '#modules/berita-acara/ba-approval/ba-approval.service';
import recordRouter from '#modules/berita-acara/ba-record/ba-record.route';
import { submitBaRevision } from '#modules/berita-acara/ba-record/ba-record.service';
import { submitBaRevisionSchema } from '#modules/berita-acara/ba-record/ba-record.validation';
import { errorHandler } from '#shared/middlewares/error.middleware';

const originalEnv = Object.fromEntries(
  ['SDEE_UPLOAD_URL', 'SDEE_VIEW_URL', 'SDEE_VIEW_TOKEN', 'SDEE_DELETE_URL', 'JWT_SECRET']
    .map((key) => [key, process.env[key]])
);
afterEach(() => {
  mock.restoreAll();
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('API revisi memvalidasi catatan dan menerima pengajuan ulang multipart', async (context) => {
  const localFetch = globalThis.fetch;
  const { record } = setup();
  process.env.JWT_SECRET = 'test-ba-revision-secret';
  db.User.findByPk.mock.mockImplementation(async (id) => ({ id, role: 'user', is_active: true }));
  mock.method(db.UserRole, 'findAll', async () => []);
  mock.method(db.ImageManagement, 'bulkCreate', async (images) => images);
  const app = express();
  app.use(express.json());
  app.use('/approvals', approvalRouter);
  app.use('/records', recordRouter);
  app.use(errorHandler);
  const server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = (id) => ({ authorization: `Bearer ${jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET)}` });

  const invalid = await localFetch(`${base}/approvals/6/request-revision`, {
    method: 'POST', headers: { ...headers('pic'), 'content-type': 'application/json' },
    body: JSON.stringify({ note: '' }),
  });
  assert.equal(invalid.status, 400);
  const requested = await localFetch(`${base}/approvals/6/request-revision`, {
    method: 'POST', headers: { ...headers('pic'), 'content-type': 'application/json' },
    body: JSON.stringify({ note: 'Perbaiki isi' }),
  });
  assert.equal(requested.status, 200);
  assert.equal(record.status, 'revision_requested');

  const form = new FormData();
  form.append('record', JSON.stringify({ field_values: { title: 'Diperbaiki' }, retained_attachment_ids: ['21'] }));
  form.append('attachments', new Blob([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10])], { type: 'image/png' }), 'lampiran.png');
  const submitted = await localFetch(`${base}/records/1/submit-revision`, {
    method: 'POST', headers: headers('creator'), body: form,
  });
  assert.equal(submitted.status, 200);
  assert.equal(record.status, 'pending');
  assert.equal(record.field_values.title, 'Diperbaiki');
});

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const model = (values) => ({
  ...values,
  async update(changes) { Object.assign(this, changes); return this; },
});

function setup() {
  const record = model({
    id: '1', creator_id: 'creator', ba_type_id: '2', ba_pic_mapping_id: '3',
    ba_number: 'BA/2600001', ba_number_sequence: '2600001', status: 'pending',
    field_values: { title: 'Semula' }, revision_history: null,
  });
  const prior = model({
    id: '4', status: 'approved', signature_url: 'signature',
    ba_approval_flow_step_id: '10', flowStep: { id: '10', sequence: 1, role: 'creator' },
  });
  const earlierVerifier = model({
    id: '5', status: 'approved', signature_url: 'prior-signature',
    ba_approval_flow_step_id: '11', flowStep: { id: '11', sequence: 2, role: 'verificator' },
  });
  const current = model({
    id: '6', ba_record_id: '1', status: 'pending', ba_approval_flow_step_id: '12',
    can_request_revision: true, can_reject: false,
    flowStep: { id: '12', sequence: 3, role: 'verificator' },
  });
  const later = model({
    id: '7', ba_record_id: '1', status: 'waiting', ba_approval_flow_step_id: '13', can_reject: true,
    flowStep: { id: '13', sequence: 4, role: 'verificator' },
  });
  const image = model({ id: '21', file_name: 'test-attachment.jpg', file_size: 42, deleted_at: null });
  Object.assign(process.env, {
    SDEE_UPLOAD_URL: 'https://example.test/upload', SDEE_VIEW_URL: 'https://example.test/view',
    SDEE_VIEW_TOKEN: 'test', SDEE_DELETE_URL: 'https://example.test/delete',
  });
  mock.method(globalThis, 'fetch', async (url, options) => options.method === 'DELETE'
    ? new Response('{}', { status: 200 })
    : new Response(JSON.stringify({ status: 'success', data: { file: options.body.get('file').name } }))
  );
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BaRecord, 'findByPk', async () => record);
  mock.method(db.User, 'findByPk', async () => ({ is_active: true, signature_url: 'current-signature' }));
  mock.method(db.BaUserRole, 'findOne', async () => ({}));
  mock.method(db.BaApproval, 'findByPk', async () => current);
  mock.method(db.BaApproval, 'findAll', async () => [prior, earlierVerifier, current, later]);
  mock.method(db.BaPicMappingStep, 'findOne', async ({ where }) => where.user_id === 'pic' ? {} : null);
  mock.method(db.BaType, 'findByPk', async () => ({ fields: [
    { key: 'title', label: 'Judul', type: 'string', required: true },
  ] }));
  mock.method(db.ImageManagement, 'findAll', async () => [image]);
  return { record, prior, earlierVerifier, current, later, image };
}

test('revisi berulang kembali ke step yang meminta tanpa mengubah persetujuan sebelumnya', async () => {
  const { record, prior, earlierVerifier, current, later, image } = setup();
  await decideBaApproval('pic', '6', 'revision_requested', '  Perbaiki judul  ');
  assert.equal(record.status, 'revision_requested');
  assert.equal(record.revision_history[0].step_id, '12');
  assert.equal(record.revision_history[0].note, 'Perbaiki judul');
  assert.equal(current.status, 'pending');
  await assert.rejects(decideBaApproval('pic', '6', 'approved'), (error) => error.statusCode === 409);

  const data = { field_values: { title: 'Diperbaiki' }, retained_attachment_ids: ['21'] };
  const result = await submitBaRevision('creator', '1', data);
  assert.equal(result.ba_number, 'BA/2600001');
  assert.equal(record.status, 'pending');
  assert.equal(record.field_values.title, 'Diperbaiki');
  assert.ok(record.revision_history[0].submitted_at);
  assert.equal(prior.signature_url, 'signature');
  assert.equal(earlierVerifier.signature_url, 'prior-signature');
  assert.equal(current.status, 'pending');
  assert.equal(later.status, 'waiting');
  assert.equal(image.deleted_at, null);

  await decideBaApproval('pic', '6', 'revision_requested', 'Perbaiki lagi');
  assert.equal(record.revision_history.length, 2);
  assert.equal(record.revision_history[1].step_id, '12');
  await submitBaRevision('creator', '1', { field_values: { title: 'Akhir' }, retained_attachment_ids: [] });
  assert.ok(image.deleted_at instanceof Date);
  assert.equal(globalThis.fetch.mock.callCount(), 1);
  await decideBaApproval('pic', '6', 'approved');
  assert.equal(current.status, 'approved');
  assert.equal(later.status, 'pending');
  assert.equal(earlierVerifier.signature_url, 'prior-signature');
  db.BaApproval.findByPk.mock.mockImplementation(async (id) => id === '7' ? later : current);
  await decideBaApproval('pic', '7', 'rejected');
  assert.equal(record.status, 'rejected');
});

test('lampiran baru disimpan dan upload dibersihkan jika penyimpanan gagal', async () => {
  const { record } = setup();
  const file = {
    fieldname: 'attachments', originalname: 'baru.png', mimetype: 'image/png',
    size: 8, buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  };
  const saveImages = mock.method(db.ImageManagement, 'bulkCreate', async (images) => images);
  await decideBaApproval('pic', '6', 'revision_requested', 'Ganti lampiran');
  await submitBaRevision('creator', '1', { field_values: { title: 'Baru' }, retained_attachment_ids: ['21'] }, [file]);
  assert.equal(saveImages.mock.calls[0].arguments[0][0].source_row_id, '1');
  assert.equal(record.status, 'pending');
  assert.equal(globalThis.fetch.mock.callCount(), 1);

  await decideBaApproval('pic', '6', 'revision_requested', 'Perbaiki lagi');
  saveImages.mock.mockImplementation(async () => { throw new Error('Penyimpanan gagal'); });
  await assert.rejects(submitBaRevision('creator', '1', { field_values: { title: 'Baru' }, retained_attachment_ids: ['21'] }, [file]), /Penyimpanan gagal/);
  assert.equal(record.status, 'revision_requested');
  assert.equal(globalThis.fetch.mock.callCount(), 3);
  assert.equal(globalThis.fetch.mock.calls[2].arguments[1].method, 'DELETE');
});

test('izin step, PIC, status dan pemilik BA ditegakkan', async () => {
  const { record, current } = setup();
  await assert.rejects(decideBaApproval('pic', '6', 'rejected'), (error) => error.statusCode === 403);
  current.can_reject = 0;
  await assert.rejects(decideBaApproval('pic', '6', 'rejected'), (error) => error.statusCode === 403);
  current.can_request_revision = false;
  await assert.rejects(decideBaApproval('pic', '6', 'revision_requested', 'Catatan'), (error) => error.statusCode === 403);
  current.can_request_revision = true;
  await assert.rejects(decideBaApproval('other', '6', 'revision_requested', 'Catatan'), (error) => error.statusCode === 403);
  await assert.rejects(decideBaApproval('pic', '6', 'revision_requested', '  '), (error) => error.statusCode === 400);
  await decideBaApproval('pic', '6', 'revision_requested', 'Catatan');
  const payload = { field_values: { title: 'Baru' }, retained_attachment_ids: ['21'] };
  await assert.rejects(submitBaRevision('other', '1', payload), (error) => error.statusCode === 403);
  await assert.rejects(submitBaRevision('creator', '1', { ...payload, retained_attachment_ids: ['999'] }), (error) => error.statusCode === 400);
  await assert.rejects(submitBaRevision('creator', '1', { ...payload, field_values: {} }), /wajib diisi/);
  assert.equal(record.status, 'revision_requested');
  assert.equal(submitBaRevisionSchema.safeParse({ ...payload, retained_attachment_ids: ['21', '21'] }).success, false);
});
