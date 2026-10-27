import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { afterEach, mock, test } from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';

import db from '#database/models/index';
import adminRouter from '#modules/admin/admin.route';
import { imagesQuery,imageUploadBody } from '#modules/admin/support/support.validation';
import { MAX_MANUAL_FILE_SIZE } from '#modules/upload/upload.constant';
import { errorHandler, notFoundHandler } from '#shared/middlewares/error.middleware';

const originalFetch = globalThis.fetch;
const originalEnv = Object.fromEntries(
  ['SDEE_UPLOAD_URL', 'SDEE_VIEW_URL', 'SDEE_VIEW_TOKEN'].map((key) => [
    key,
    process.env[key],
  ])
);

afterEach(() => {
  mock.restoreAll();
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

function form(
  buffer = Buffer.from('File uji'),
  name = 'dokumen.pdf',
  mime = 'application/pdf'
) {
  const body = new FormData();
  body.append('file', new Blob([buffer], { type: mime }), name);
  return body;
}

async function setup(context) {
  process.env.SDEE_UPLOAD_URL = 'https://storage.example.test/upload';
  process.env.SDEE_VIEW_URL = 'https://storage.example.test/view';
  process.env.SDEE_VIEW_TOKEN = 'fixture-token';
  mock.method(console, 'error', () => {});
  mock.method(jwt, 'verify', (token) => ({ id: token }));
  mock.method(db.User, 'findByPk', async (id) => ({
    id,
    role: id === 'admin' ? 'super_admin' : 'user',
    is_active: true,
  }));
  mock.method(db.UserRole, 'findAll', async () => []);
  const transaction = {};
  const transactions = mock.method(db.sequelize, 'transaction', async (callback) =>
    callback(transaction)
  );
  const created = mock.method(db.ImageManagement, 'create', async (values) => ({
    id: 101,
    ...values,
  }));
  const audit = mock.method(db.AdminActionLog, 'create', async (values) => values);
  const uploaded = mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, process.env.SDEE_UPLOAD_URL);
    const file = options.body.get('file');
    return new Response(JSON.stringify({ status: 'success', data: { file: file.name } }), {
      status: 200,
    });
  });
  const app = express();
  app.use(express.json());
  app.use('/api/admin', adminRouter);
  app.use(notFoundHandler, errorHandler);
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  context.after(() => new Promise((resolve) => server.close(resolve)));
  async function request(body, actor = 'admin', path = '/api/admin/files') {
    const response = await originalFetch(
      `http://127.0.0.1:${server.address().port}${path}`,
      {
        method: 'POST',
        headers: actor ? { Authorization: `Bearer ${actor}` } : {},
        body,
      }
    );
    return { status: response.status, body: await response.json() };
  }
  return { request, uploaded, created, audit, transactions, transaction };
}

test('manual upload requires authentication and Super Admin before accepting files', async (context) => {
  const { request, uploaded, created } = await setup(context);
  assert.equal((await request(form(), null)).status, 401);
  assert.equal((await request(form(), 'user')).status, 403);
  assert.equal(uploaded.mock.callCount(), 0);
  assert.equal(created.mock.callCount(), 0);
});

test('arbitrary file types get unique safe names, unchanged bytes, manual source and atomic audit', async (context) => {
  const { request, uploaded, created, audit, transaction } = await setup(context);
  const bytes = Buffer.from('<?php echo "test"; ?>');
  const first = await request(form(bytes, '../../payload.php', 'application/x-httpd-php'));
  const second = await request(
    form(bytes, 'file-without-extension', 'application/octet-stream')
  );
  for (const response of [first, second]) {
    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.source_type, 'manual');
    assert.equal(response.body.data.source_row_id, null);
    assert.equal(response.body.data.mime_type, 'application/octet-stream');
    assert.equal(response.body.data.file_size, bytes.length);
    assert.match(response.body.data.file_name, /^manual-[0-9a-f-]+\.bin$/);
    assert.ok(response.body.data.image_url.startsWith(process.env.SDEE_VIEW_URL));
  }
  assert.notEqual(first.body.data.file_name, second.body.data.file_name);
  for (const call of uploaded.mock.calls) {
    const file = call.arguments[1].body.get('file');
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), bytes);
    assert.equal(file.type, 'application/octet-stream');
  }
  const [values, options] = created.mock.calls[0].arguments;
  assert.equal(values.uploaded_by_id, 'admin');
  assert.equal(values.source_row_id, null);
  assert.equal(options.transaction, transaction);
  assert.equal(audit.mock.calls[0].arguments[0].action, 'admin.file.upload');
  assert.equal(audit.mock.calls[0].arguments[1].transaction, transaction);
  assert.equal(
    JSON.stringify(audit.mock.calls[0].arguments[0]).includes('fixture-token'),
    false
  );
});

test('raster signatures preserve image URLs; claimed image MIME alone does not', async (context) => {
  const { request } = await setup(context);
  for (const [bytes, extension, mime] of [
    [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), 'png', 'image/png'],
    [Buffer.from([255, 216, 255, 224]), 'jpg', 'image/jpeg'],
    [Buffer.from('RIFF0000WEBP'), 'webp', 'image/webp'],
    [Buffer.from('GIF89a'), 'gif', 'image/gif'],
    [Buffer.from('<svg onload="alert(1)"></svg>'), 'bin', 'application/octet-stream'],
  ]) {
    const response = await request(form(bytes, 'pretend.png', 'image/png'));
    assert.equal(response.status, 201);
    assert.ok(response.body.data.file_name.endsWith(`.${extension}`));
    assert.equal(response.body.data.mime_type, mime);
  }
});

test('manual upload accepts exactly 10 MiB and rejects larger files', async (context) => {
  const { request, uploaded } = await setup(context);
  assert.equal((await request(form(Buffer.alloc(MAX_MANUAL_FILE_SIZE)))).status, 201);
  const tooLarge = await request(form(Buffer.alloc(MAX_MANUAL_FILE_SIZE + 1)));
  assert.equal(tooLarge.status, 413);
  assert.match(tooLarge.body.message, /10 MB/);
  assert.equal(uploaded.mock.callCount(), 1);
});

test('missing, duplicate, unexpected fields and source spoofing are rejected', async (context) => {
  const { request, uploaded } = await setup(context);
  assert.equal((await request(new FormData())).status, 400);
  const duplicate = form();
  duplicate.append('file', new Blob(['extra']), 'extra.zip');
  assert.equal((await request(duplicate)).status, 400);
  const wrongField = new FormData();
  wrongField.append('image', new Blob(['test']), 'test.txt');
  assert.equal((await request(wrongField)).status, 400);
  for (const [key, value] of [
    ['source_type', 'delivery_proof'],
    ['source_row_id', '123'],
    ['uploaded_by_id', 'other'],
  ]) {
    const body = form();
    body.append(key, value);
    assert.equal((await request(body)).status, 400);
  }
  assert.equal(uploaded.mock.callCount(), 0);
});

test('remote failures and unsafe remote filenames do not create database records', async (context) => {
  const { request, uploaded, created } = await setup(context);
  const responses = [
    async () => {
      throw new Error('offline');
    },
    async () => new Response('not JSON', { status: 502 }),
    async () => new Response(JSON.stringify({ status: 'error' }), { status: 400 }),
    async () =>
      new Response(JSON.stringify({ status: 'success', data: { file: '../unsafe.bin' } })),
    async () =>
      new Response(JSON.stringify({ status: 'success', data: { file: 'manual.php' } })),
  ];
  for (const implementation of responses) {
    uploaded.mock.mockImplementation(implementation);
    assert.equal((await request(form())).status, 502);
  }
  assert.equal(created.mock.callCount(), 0);
});

test('missing storage configuration rejects before contacting storage', async (context) => {
  const { request, uploaded, created } = await setup(context);
  delete process.env.SDEE_UPLOAD_URL;
  assert.equal((await request(form())).status, 500);
  assert.equal(uploaded.mock.callCount(), 0);
  assert.equal(created.mock.callCount(), 0);
});

test('audit failure rejects upload transaction rather than reporting success', async (context) => {
  const { request, audit, transactions } = await setup(context);
  audit.mock.mockImplementation(async () => {
    throw new Error('audit unavailable');
  });
  assert.equal((await request(form())).status, 500);
  assert.equal(transactions.mock.callCount(), 1);
});

test('operational image upload keeps its MIME, source and 5 MiB restrictions', async (context) => {
  const { request, uploaded } = await setup(context);
  assert.equal((await request(form(), 'admin', '/api/admin/images')).status, 400);
  const tooLarge = form(Buffer.alloc(6 * 1024 * 1024), 'photo.png', 'image/png');
  assert.equal((await request(tooLarge, 'admin', '/api/admin/images')).status, 400);
  assert.equal(imageUploadBody.safeParse({ source_type: 'manual' }).success, false);
  assert.equal(imagesQuery.safeParse({ source_type: 'manual' }).success, true);
  assert.equal(uploaded.mock.callCount(), 0);
});
