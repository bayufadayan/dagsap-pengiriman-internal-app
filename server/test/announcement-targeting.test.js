import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import db from '#database/models/index';
import { getLatestUpdateService } from '#modules/update/update.service';
import { getPublicUpdateWhere } from '#modules/update/update.repository';
import { patchUpdateBodySchema } from '#modules/admin/update/update.validation';
import { changeUpdatePublicationService } from '#modules/admin/update/update.service';
import jwt from 'jsonwebtoken';
import { authenticate } from '#shared/middlewares/auth.middleware';

afterEach(() => mock.restoreAll());

test('authentication uses current database location instead of stale token location', async () => {
  mock.method(jwt, 'verify', () => ({ id: 'user', default_location_id: 'old' }));
  mock.method(db.User, 'findByPk', async () => ({
    id: 'user',
    role: 'user',
    is_active: true,
    default_location_id: 'new',
  }));
  mock.method(db.UserRole, 'findAll', async () => []);
  const req = { headers: { authorization: 'Bearer token' } };
  await authenticate(req, {}, (error) => {
    if (error) throw error;
  });
  assert.equal(req.user.default_location_id, 'new');
});

test('public query restricts location and denies missing locations', () => {
  const generator = db.sequelize.getQueryInterface().queryGenerator;
  const where = (location) =>
    generator.selectQuery(
      'updates',
      {
        where: getPublicUpdateWhere(['user'], new Date('2026-12-06T00:00:00Z'), location),
      },
      db.Update
    );
  assert.match(where('sentul'), /target_location_ids/);
  assert.match(where('sentul'), /sentul/);
  assert.match(where(null), /0\s*=\s*1|1\s*=\s*0/);
});

test('admin accepts selected locations and rejects empty or duplicate selections', () => {
  assert.equal(
    patchUpdateBodySchema.safeParse({ target_location_ids: ['sentul', 'gw'] }).success,
    true
  );
  assert.equal(
    patchUpdateBodySchema.safeParse({ target_location_ids: null }).success,
    true
  );
  assert.equal(patchUpdateBodySchema.safeParse({ target_location_ids: [] }).success, false);
  assert.equal(
    patchUpdateBodySchema.safeParse({ target_location_ids: ['sentul', 'sentul'] }).success,
    false
  );
});

test('latest announcement does not fall back when stopped or expired', async () => {
  let row = {
    id: 'b',
    version: '2026.10/2',
    title: 'B',
    content: { target_roles: ['all'], general: {} },
    modal_stopped_at: new Date(),
    modal_expires_at: null,
  };
  const find = mock.method(db.Update, 'findOne', async () => row);
  const user = { roles: ['user'], default_location_id: 'sentul' };
  assert.equal(await getLatestUpdateService(user), null);
  assert.equal(find.mock.callCount(), 1);
  row = { ...row, modal_stopped_at: null, modal_expires_at: new Date('2000-01-01') };
  assert.equal(await getLatestUpdateService(user), null);
  assert.equal(find.mock.callCount(), 2);
});

test('admin cannot publish after modal expiration and can stop a published modal', async () => {
  const admin = { id: 'admin', roles: ['super_admin'] };
  const row = {
    id: 'update',
    status: 'draft',
    publish_at: null,
    modal_expires_at: new Date('2000-01-01'),
    modal_stopped_at: null,
    content: {
      target_roles: ['all'],
      general: { summary: 'Summary', markdown: 'Details' },
    },
    async update(values) {
      Object.assign(this, values);
      return this;
    },
  };
  mock.method(db.sequelize, 'transaction', async (fn) =>
    fn({ LOCK: { UPDATE: 'UPDATE' } })
  );
  mock.method(db.Update, 'findByPk', async () => row);
  const audit = mock.method(db.AdminActionLog, 'create', async (values) => values);
  await assert.rejects(
    changeUpdatePublicationService(admin, row.id, 'publish'),
    /Waktu akhir modal/
  );
  row.status = 'published';
  row.publish_at = new Date('1999-01-01');
  const stopped = await changeUpdatePublicationService(admin, row.id, 'stop-modal');
  assert.ok(stopped.modal_stopped_at);
  assert.equal(audit.mock.callCount(), 1);
  await changeUpdatePublicationService(admin, row.id, 'stop-modal');
  assert.equal(audit.mock.callCount(), 1);
});
