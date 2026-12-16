import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { updateMySignatureService } from '#modules/user/user.service';

const originalSdee = {
  SDEE_UPLOAD_URL: process.env.SDEE_UPLOAD_URL,
  SDEE_VIEW_URL: process.env.SDEE_VIEW_URL,
  SDEE_VIEW_TOKEN: process.env.SDEE_VIEW_TOKEN,
};

afterEach(() => {
  mock.restoreAll();
  for (const [key, value] of Object.entries(originalSdee)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aS8AAAAASUVORK5CYII=',
  'base64'
);
const file = (buffer) => ({
  fieldname: 'file', originalname: 'signature.png', mimetype: 'image/png', buffer, size: buffer.length,
});

test('tanda tangan harus berupa satu PNG persegi', async () => {
  await assert.rejects(updateMySignatureService('user', []), /satu tanda tangan/);
  await assert.rejects(updateMySignatureService('user', [file(Buffer.from('invalid'))]), /PNG/);
  const rectangle = Buffer.from(png);
  rectangle.writeUInt32BE(2, 16);
  await assert.rejects(updateMySignatureService('user', [file(rectangle)]), /persegi/);
});

test('tanda tangan dihubungkan ke user yang sedang login', async () => {
  process.env.SDEE_UPLOAD_URL = 'https://example.test/upload';
  process.env.SDEE_VIEW_URL = 'https://example.test/view';
  process.env.SDEE_VIEW_TOKEN = 'test';
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    status: 'success', data: { file: 'signature.png', size: png.length },
  })));
  mock.method(db.ImageManagement, 'bulkCreate', async (rows) => [{ ...rows[0], id: 7 }]);
  mock.method(db.ImageManagement, 'update', async () => [1]);
  mock.method(db.User, 'findOne', async () => ({ id: 'user' }));
  mock.method(db.User, 'update', async () => [1]);

  const result = await updateMySignatureService('user', [file(png)]);
  assert.equal(result.signature_url, 'https://example.test/view/signature.png?token=test');
  assert.equal(db.ImageManagement.update.mock.calls[0].arguments[0].source_row_id, 'user');
  assert.equal(db.User.update.mock.calls[0].arguments[1].where.id, 'user');
});
