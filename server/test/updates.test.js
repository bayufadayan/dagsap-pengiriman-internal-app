import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { afterEach, mock, test } from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';
import { DataTypes, Op } from 'sequelize';

import db from '#database/models/index';
import adminRouter from '#modules/admin/admin.route';
import * as adminService from '#modules/admin/update/update.service';
import {
  createUpdateBodySchema,
  emptyUpdateBodySchema,
  listAdminUpdatesQuerySchema,
  patchUpdateBodySchema,
  publishUpdateBodySchema,
} from '#modules/admin/update/update.validation';
import { getPublicationState, mapPublicUpdate } from '#modules/update/update.helper';
import * as repository from '#modules/update/update.repository';
import publicRouter from '#modules/update/update.route';
import * as publicService from '#modules/update/update.service';
import {
  baseVersionSchema,
  listUpdatesQuerySchema,
  publicationDateSchema,
  updateContentSchema,
} from '#modules/update/update.validation';
import { authenticate, authorize } from '#shared/middlewares/auth.middleware';
import { errorHandler, notFoundHandler } from '#shared/middlewares/error.middleware';

afterEach(() => mock.restoreAll());

const require = createRequire(import.meta.url);
const admin = { id: '2026-0000000000000001', roles: ['super_admin'] };
const id = '2026-0000000000000010';
const block = {
  summary: 'Ringkasan',
  markdown: '## Judul\n\n```js\nconst value = 1;\n```\n',
};
const content = { target_roles: ['pic'], pic: block };
const query = { page: 1, limit: 10, q: '' };

function updateRow(values = {}) {
  const row = {
    id,
    version: '2026.10/1',
    base_version: '2026.10',
    release_number: 1,
    title: 'Pembaruan',
    content,
    status: 'draft',
    publish_at: null,
    created_by_id: admin.id,
    createdBy: { id: admin.id, name: 'Admin pengujian' },
    ...values,
    async update(changes) {
      Object.assign(this, changes);
      return this;
    },
    async destroy() {
      this.deleted = true;
    },
  };
  return row;
}

function mockMutation(row) {
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  const find = mock.method(db.Update, 'findByPk', async () => row);
  const audit = mock.method(db.AdminActionLog, 'create', async (values) => values);
  return { transaction, find, audit };
}

test('base version, role content and raw Markdown validation', () => {
  assert.equal(baseVersionSchema.parse('2026.10'), '2026.10');
  for (const value of ['2026.00', '2026.13', '26.10', 'v2026.10'])
    assert.equal(baseVersionSchema.safeParse(value).success, false);
  assert.equal(updateContentSchema.parse(content).pic.markdown, block.markdown);
  assert.equal(
    updateContentSchema.safeParse({ target_roles: ['all'], general: block }).success,
    true
  );
  assert.equal(
    updateContentSchema.safeParse({ target_roles: ['pic', 'driver'], general: block })
      .success,
    true
  );
  for (const invalid of [
    { target_roles: [] },
    { target_roles: ['pic', 'pic'], pic: block },
    { target_roles: ['all', 'pic'], general: block },
    { target_roles: ['unknown'], general: block },
    { target_roles: ['pic'], driver: block },
    { target_roles: ['all'], pic: block },
    { ...content, internal: true },
    { ...content, pic: { ...block, html: '<div />' } },
    { ...content, pic: { ...block, markdown: '  ' } },
    { ...content, pic: { ...block, summary: 'a'.repeat(501) } },
    { ...content, pic: { ...block, markdown: 'a'.repeat(20001) } },
  ])
    assert.equal(
      updateContentSchema.safeParse(invalid).success,
      false,
      JSON.stringify(invalid).slice(0, 100)
    );
});

test('strict create/edit/query schemas reject client identity, version and state overrides', () => {
  const payload = { mode: 'new', base_version: '2026.10', title: 'Judul', content };
  for (const key of [
    'created_by_id',
    'release_number',
    'version',
    'status',
    'id',
    'publish_at',
  ]) {
    assert.equal(
      createUpdateBodySchema.safeParse({ ...payload, [key]: 'override' }).success,
      false
    );
  }
  assert.equal(patchUpdateBodySchema.safeParse({}).success, false);
  assert.equal(patchUpdateBodySchema.safeParse({ base_version: '2026.11' }).success, false);
  for (const schema of [listUpdatesQuerySchema, listAdminUpdatesQuerySchema]) {
    assert.equal(schema.safeParse({ limit: 101 }).success, false);
    assert.equal(schema.safeParse({ page: 0 }).success, false);
    assert.equal(schema.safeParse({ roles: ['pic'] }).success, false);
  }
  assert.deepEqual(publishUpdateBodySchema.parse(undefined), {});
  assert.deepEqual(emptyUpdateBodySchema.parse(undefined), {});
  assert.equal(emptyUpdateBodySchema.safeParse({ status: 'draft' }).success, false);
});

test('schedule parses unzoned ISO as WIB and preserves explicit offset/UTC instants', () => {
  assert.equal(
    publicationDateSchema.parse('2026-11-01T08:00').toISOString(),
    '2026-11-01T01:00:00.000Z'
  );
  assert.equal(
    publicationDateSchema.parse('2026-11-01T08:00:00.123+07:00').toISOString(),
    '2026-11-01T01:00:00.123Z'
  );
  assert.equal(
    publicationDateSchema.parse('2026-11-01T01:00:00Z').toISOString(),
    '2026-11-01T01:00:00.000Z'
  );
  for (const invalid of ['01/11/2026 08:00', '2026-02-30T08:00', '2026-11-01'])
    assert.equal(publicationDateSchema.safeParse(invalid).success, false);
});

test('public mapper emits only owned and targeted role sections and safe metadata', () => {
  const row = updateRow({
    status: 'published',
    content: {
      target_roles: ['pic', 'driver'],
      general: block,
      pic: block,
      driver: block,
      courier: block,
      super_admin: block,
    },
  });
  const pic = mapPublicUpdate(row, ['user', 'pic']);
  assert.deepEqual(Object.keys(pic.content), ['general', 'pic']);
  assert.deepEqual(pic.target_roles, ['pic']);
  assert.equal(pic.created_by_id, undefined);
  assert.equal(pic.content.target_roles, undefined);
  const both = mapPublicUpdate(row, ['pic', 'driver']);
  assert.deepEqual(Object.keys(both.content).sort(), ['driver', 'general', 'pic']);
  const all = mapPublicUpdate(
    { ...row, content: { ...row.content, target_roles: ['all'] } },
    ['user', 'courier']
  );
  assert.deepEqual(Object.keys(all.content), ['general', 'courier']);
  assert.deepEqual(all.target_roles, ['all']);
});

test('SQL role filter, publication eligibility and pagination are applied before query limit', async () => {
  const now = new Date('2026-11-01T01:00:00Z');
  const spy = mock.method(db.Update, 'findAndCountAll', async () => ({
    rows: [],
    count: 0,
  }));
  await repository.findPublicUpdates(
    ['user', 'pic'],
    { ...query, page: 2, q: 'Judul' },
    now
  );
  const options = spy.mock.calls[0].arguments[0];
  assert.equal(options.where.status, 'published');
  assert.equal(options.where.publish_at[Op.lte], now);
  assert.equal(options.where[Op.or].length, 3);
  assert.equal(options.limit, 10);
  assert.equal(options.offset, 10);
  assert.deepEqual(options.order, [
    ['publish_at', 'DESC'],
    ['id', 'DESC'],
  ]);
  assert.ok(options.where[Op.and]);
});

test('latest and detail queries use the same role predicate, never a latest global fallback', async () => {
  const spy = mock.method(db.Update, 'findOne', async () => null);
  assert.equal(await publicService.getLatestUpdateService({ roles: ['pic'] }), null);
  await assert.rejects(publicService.getUpdateService({ roles: ['user'] }, id), {
    statusCode: 404,
  });
  const [latest, detail] = spy.mock.calls.map((call) => call.arguments[0]);
  assert.equal(latest.where[Op.or].length, 2);
  assert.equal(detail.where.id, id);
  assert.equal(detail.where[Op.or].length, 2);
  assert.deepEqual(latest.order, [
    ['publish_at', 'DESC'],
    ['id', 'DESC'],
  ]);
});

test('public list preserves filtered totals and safely maps all returned rows', async () => {
  mock.method(db.Update, 'findAndCountAll', async () => ({
    count: 11,
    rows: [
      updateRow({ content: { target_roles: ['all'], general: block, super_admin: block } }),
    ],
  }));
  const result = await publicService.listUpdatesService({ roles: ['user'] }, query);
  assert.deepEqual(result.pagination, { page: 1, limit: 10, totalData: 11, totalPage: 2 });
  assert.deepEqual(Object.keys(result.rows[0].content), ['general']);
});

test('publication becomes active exactly at publish_at without a scheduled DB status', () => {
  const publishAt = new Date('2026-11-01T01:00:00.123Z');
  const row = updateRow({ status: 'published', publish_at: publishAt });
  assert.equal(getPublicationState(row, new Date(publishAt.getTime() - 1)), 'scheduled');
  assert.equal(getPublicationState(row, publishAt), 'published');
  assert.equal(getPublicationState({ ...row, status: 'draft' }, publishAt), 'draft');
  assert.equal(
    getPublicationState({ ...row, status: 'withdrawn' }, publishAt),
    'withdrawn'
  );
});

test('new version starts at /1 with authenticated creator and transactional audit', async () => {
  const row = updateRow();
  const { transaction, audit } = mockMutation(row);
  mock.method(db.Update, 'findOne', async () => null);
  const create = mock.method(db.Update, 'create', async (values) => updateRow(values));
  const result = await adminService.createAdminUpdateService(admin, {
    mode: 'new',
    base_version: '2026.10',
    title: 'Judul',
    content,
  });
  assert.equal(result.version, '2026.10/1');
  assert.equal(create.mock.calls[0].arguments[0].created_by_id, admin.id);
  assert.equal(create.mock.calls[0].arguments[0].status, 'draft');
  assert.equal(create.mock.calls[0].arguments[1].transaction, transaction);
  assert.equal(audit.mock.calls[0].arguments[1].transaction, transaction);
  assert.equal(audit.mock.calls[0].arguments[0].action, 'update.create');
  assert.equal(
    JSON.stringify(audit.mock.calls[0].arguments[0]).includes('markdown'),
    false
  );
});

test('new existing base rejects, missing existing base rejects, existing continues highest number', async () => {
  mockMutation(updateRow({ version: '2026.10/4', release_number: 4 }));
  const last = mock.method(db.Update, 'findOne', async () => ({ release_number: 3 }));
  await assert.rejects(
    adminService.createAdminUpdateService(admin, {
      mode: 'new',
      base_version: '2026.10',
      title: 'Judul',
      content,
    }),
    { statusCode: 409 }
  );
  const create = mock.method(db.Update, 'create', async (values) => updateRow(values));
  const data = await adminService.createAdminUpdateService(admin, {
    mode: 'existing',
    base_version: '2026.10',
    title: 'Judul',
    content,
  });
  assert.equal(data.version, '2026.10/4');
  assert.equal(create.mock.calls[0].arguments[0].release_number, 4);
  assert.equal(last.mock.calls[0].arguments[0].lock, 'UPDATE');
  last.mock.mockImplementation(async () => null);
  await assert.rejects(
    adminService.createAdminUpdateService(admin, {
      mode: 'existing',
      base_version: '2026.10',
      title: 'Judul',
      content,
    }),
    { statusCode: 409 }
  );
});

test('simulated concurrent releases retry unique collision and receive distinct numbers', async () => {
  mockMutation(updateRow());
  let highest = 2;
  let initialReads = 0;
  const records = new Map();
  mock.method(db.Update, 'findOne', async () => ({
    release_number: initialReads++ < 2 ? 2 : highest,
  }));
  mock.method(db.Update, 'findByPk', async (id) => records.get(id));
  mock.method(db.Update, 'create', async (values) => {
    if ([...records.values()].some((row) => row.version === values.version)) {
      const error = new Error('simulated unique conflict');
      error.name = 'SequelizeUniqueConstraintError';
      throw error;
    }
    highest = values.release_number;
    const row = updateRow({ ...values, id: `2026-${String(highest).padStart(16, '0')}` });
    records.set(row.id, row);
    return row;
  });
  const payload = { mode: 'existing', base_version: '2026.10', title: 'Judul', content };
  const results = await Promise.all([
    adminService.createAdminUpdateService(admin, payload),
    adminService.createAdminUpdateService(admin, payload),
  ]);
  assert.deepEqual(results.map((row) => row.release_number).sort(), [3, 4]);
});

test('numbering retries are bounded for unique conflicts and deadlocks', async () => {
  mockMutation(updateRow());
  const last = mock.method(db.Update, 'findOne', async () => {
    throw Object.assign(new Error('deadlock'), { original: { code: 'ER_LOCK_DEADLOCK' } });
  });
  await assert.rejects(
    adminService.createAdminUpdateService(admin, {
      mode: 'new',
      base_version: '2026.10',
      title: 'Judul',
      content,
    }),
    { statusCode: 409 }
  );
  assert.equal(last.mock.callCount(), 3);
});

test('simulated new-base race creates only /1 and rejects the losing new request', async () => {
  const row = updateRow();
  mockMutation(row);
  let initialReads = 0;
  let created = false;
  mock.method(db.Update, 'findOne', async () => (initialReads++ < 2 ? null : row));
  const create = mock.method(db.Update, 'create', async (values) => {
    if (created)
      throw Object.assign(new Error('unique version'), {
        name: 'SequelizeUniqueConstraintError',
      });
    created = true;
    return Object.assign(row, values);
  });
  const payload = { mode: 'new', base_version: '2026.10', title: 'Judul', content };
  const results = await Promise.allSettled([
    adminService.createAdminUpdateService(admin, payload),
    adminService.createAdminUpdateService(admin, payload),
  ]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
  assert.equal(
    results.find((result) => result.status === 'rejected').reason.statusCode,
    409
  );
  assert.equal(row.version, '2026.10/1');
  assert.equal(create.mock.callCount(), 2);
});

test('numbering protects unsigned limit and propagates audit failure without retry', async () => {
  const row = updateRow();
  const { audit } = mockMutation(row);
  const last = mock.method(db.Update, 'findOne', async () => ({
    release_number: 4294967295,
  }));
  const payload = { mode: 'existing', base_version: '2026.10', title: 'Judul', content };
  await assert.rejects(adminService.createAdminUpdateService(admin, payload), {
    statusCode: 409,
  });
  assert.equal(audit.mock.callCount(), 0);
  last.mock.mockImplementation(async () => ({ release_number: 1 }));
  const create = mock.method(db.Update, 'create', async (values) => updateRow(values));
  audit.mock.mockImplementation(async () => {
    throw new Error('Audit write failed');
  });
  await assert.rejects(
    adminService.createAdminUpdateService(admin, payload),
    /Audit write failed/
  );
  assert.equal(create.mock.callCount(), 1);
});

test('draft publication rejects invalid stored content and uses or overrides its saved schedule', async () => {
  const row = updateRow({ content: { target_roles: ['pic'] } });
  const { audit } = mockMutation(row);
  await assert.rejects(adminService.changeUpdatePublicationService(admin, id, 'publish'), {
    name: 'ZodError',
  });
  assert.equal(audit.mock.callCount(), 0);
  row.content = content;
  row.publish_at = new Date('2099-01-01T00:00:00Z');
  assert.equal(
    (await adminService.changeUpdatePublicationService(admin, id, 'publish'))
      .publication_state,
    'scheduled'
  );
  await adminService.changeUpdatePublicationService(admin, id, 'cancel-schedule');
  await adminService.patchAdminUpdateService(admin, id, {
    publish_at: new Date('2099-01-01T00:00:00Z'),
  });
  assert.equal(row.status, 'draft');
  assert.equal(
    (
      await adminService.changeUpdatePublicationService(admin, id, 'publish', {
        publish_at: null,
      })
    ).publication_state,
    'published'
  );
});

test('draft publishes immediately or schedules future, validating stored content again', async () => {
  const row = updateRow();
  const { audit } = mockMutation(row);
  const scheduled = await adminService.changeUpdatePublicationService(
    admin,
    id,
    'publish',
    { publish_at: new Date('2099-01-01T00:00:00Z') }
  );
  assert.equal(scheduled.status, 'published');
  assert.equal(scheduled.publication_state, 'scheduled');
  assert.equal(audit.mock.calls[0].arguments[0].action, 'update.schedule');
  await adminService.changeUpdatePublicationService(admin, id, 'cancel-schedule');
  assert.equal(row.status, 'draft');
  assert.equal(row.publish_at, null);
  const active = await adminService.changeUpdatePublicationService(admin, id, 'publish');
  assert.equal(active.publication_state, 'published');
  assert.equal(audit.mock.calls[2].arguments[0].action, 'update.publish');
});

test('published correction preserves identity/version/targets and rejects schedule changes', async () => {
  const row = updateRow({
    status: 'published',
    publish_at: new Date('2020-01-01T00:00:00Z'),
  });
  mockMutation(row);
  const result = await adminService.patchAdminUpdateService(admin, id, {
    title: 'Koreksi',
    content: { ...content, pic: { ...block, summary: 'Koreksi' } },
  });
  assert.equal(result.id, id);
  assert.equal(result.version, '2026.10/1');
  assert.equal(result.title, 'Koreksi');
  await assert.rejects(
    adminService.patchAdminUpdateService(admin, id, {
      content: { target_roles: ['driver'], driver: block },
    }),
    { statusCode: 409 }
  );
  await assert.rejects(
    adminService.patchAdminUpdateService(admin, id, {
      publish_at: new Date('2099-01-01T00:00:00Z'),
    }),
    { statusCode: 409 }
  );
  await assert.rejects(
    adminService.changeUpdatePublicationService(admin, id, 'cancel-schedule'),
    { statusCode: 409 }
  );
  await assert.rejects(adminService.deleteAdminUpdateService(admin, id), {
    statusCode: 409,
  });
});

test('scheduled content/targets/schedule may change but past schedules and null are rejected', async () => {
  const row = updateRow({
    status: 'published',
    publish_at: new Date('2099-01-01T00:00:00Z'),
  });
  mockMutation(row);
  await adminService.patchAdminUpdateService(admin, id, {
    content: { target_roles: ['driver'], driver: block },
    publish_at: new Date('2099-02-01T00:00:00Z'),
  });
  assert.deepEqual(row.content.target_roles, ['driver']);
  await assert.rejects(
    adminService.patchAdminUpdateService(admin, id, {
      publish_at: new Date('2020-01-01T00:00:00Z'),
    }),
    { statusCode: 400 }
  );
  await assert.rejects(
    adminService.patchAdminUpdateService(admin, id, { publish_at: null }),
    { statusCode: 409 }
  );
});

test('withdrawn is terminal and cannot be edited, republished, deleted or cancelled', async () => {
  const row = updateRow({
    status: 'published',
    publish_at: new Date('2020-01-01T00:00:00Z'),
  });
  mockMutation(row);
  const result = await adminService.changeUpdatePublicationService(admin, id, 'withdraw');
  assert.equal(result.status, 'withdrawn');
  for (const action of ['publish', 'cancel-schedule', 'withdraw'])
    await assert.rejects(adminService.changeUpdatePublicationService(admin, id, action), {
      statusCode: 409,
    });
  await assert.rejects(adminService.patchAdminUpdateService(admin, id, { title: 'Edit' }), {
    statusCode: 409,
  });
  await assert.rejects(adminService.deleteAdminUpdateService(admin, id), {
    statusCode: 409,
  });
});

test('draft deletion audits its reserved version and rejects missing records', async () => {
  const row = updateRow();
  const { find, audit } = mockMutation(row);
  await adminService.deleteAdminUpdateService(admin, id);
  assert.equal(row.deleted, true);
  assert.equal(audit.mock.calls[0].arguments[0].action, 'update.delete_draft');
  find.mock.mockImplementation(async () => null);
  await assert.rejects(adminService.getAdminUpdateService(id), { statusCode: 404 });
  await assert.rejects(adminService.patchAdminUpdateService(admin, id, { title: 'Edit' }), {
    statusCode: 404,
  });
  await assert.rejects(adminService.changeUpdatePublicationService(admin, id, 'publish'), {
    statusCode: 404,
  });
  await assert.rejects(adminService.deleteAdminUpdateService(admin, id), {
    statusCode: 404,
  });
});

test('admin scheduled and active list filters use exclusive/inclusive timestamp boundaries', async () => {
  const now = new Date();
  const spy = mock.method(db.Update, 'findAndCountAll', async () => ({
    rows: [],
    count: 0,
  }));
  await repository.findAdminUpdates(
    { ...query, status: 'scheduled', base_version: '2026.10' },
    now
  );
  await repository.findAdminUpdates({ ...query, status: 'published' }, now);
  assert.equal(spy.mock.calls[0].arguments[0].where.publish_at[Op.gt], now);
  assert.equal(spy.mock.calls[1].arguments[0].where.publish_at[Op.lte], now);
  assert.equal(spy.mock.calls[0].arguments[0].where.base_version, '2026.10');
});

test('Sequelize generates valid JSON paths for list, latest and detail, with escaped search text', async () => {
  const sql = [];
  mock.method(db.sequelize, 'query', async (statement, options) => {
    sql.push(statement);
    return options.plain ? { count: 0 } : [];
  });
  await repository.findPublicUpdates(
    ['user', 'pic'],
    { ...query, q: "x' OR 1=1 --" },
    new Date()
  );
  await repository.findLatestPublicUpdate(['user', 'pic'], new Date());
  await repository.findPublicUpdateById(id, ['user', 'pic'], new Date());
  assert.equal(sql.length, 4);
  for (const statement of sql) {
    assert.match(statement, /JSON_CONTAINS\(`Update`\.`content`/);
    assert.match(statement, /'\$\.target_roles'/);
    assert.doesNotMatch(statement, /\$\$\.target_roles/);
    assert.match(statement, /\[\\?"pic\\?"\]/);
    assert.match(statement, /`Update`\.`status` = 'published'/);
  }
  assert.match(sql[1], /LIMIT 0, 10/);
  assert.ok(sql[1].includes("\\'"));
});

test('exactly two new migrations generate MySQL DDL and reverse their own tables', async () => {
  const sql = [];
  mock.method(db.sequelize, 'query', async (statement) => {
    sql.push(statement);
    return [];
  });
  const migrations = [
    require('../src/database/migrations/20261025000000-create-updates.cjs'),
    require('../src/database/migrations/20261025000100-create-development-suggestions.cjs'),
  ];
  const queryInterface = db.sequelize.getQueryInterface();
  for (const migration of migrations) await migration.up(queryInterface, DataTypes);
  assert.equal(sql.filter((statement) => statement.startsWith('CREATE TABLE')).length, 2);
  assert.match(sql.join('\n'), /UNIQUE INDEX `updates_version_unique`/);
  assert.match(sql.join('\n'), /UNIQUE INDEX `updates_base_release_unique`/);
  assert.match(sql.join('\n'), /`publish_at` DATETIME\(3\)/);
  assert.match(sql.join('\n'), /FOREIGN KEY \(`created_by_id`\) REFERENCES `users`/);
  assert.match(sql.join('\n'), /`content` JSON NOT NULL/);
  for (const migration of migrations.toReversed()) await migration.down(queryInterface);
  assert.equal(sql.filter((statement) => statement.startsWith('DROP TABLE')).length, 2);
  assert.equal(db.Update.associations.createdBy.target, db.User);
  assert.equal(db.DevelopmentSuggestion.associations.reviewedBy.target, db.User);
});

test('public route latest and admin base versions precede id routes; admin role gate stays enforced', () => {
  const publicPaths = publicRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => layer.route.path);
  assert.ok(publicPaths.indexOf('/latest') < publicPaths.indexOf('/:id'));
  assert.equal(publicRouter.stack[0].handle, authenticate);
  const mounted = adminRouter.stack.find((layer) =>
    layer.handle?.stack?.some((child) => child.route?.path === '/base-versions')
  );
  assert.ok(mounted);
  const adminPaths = mounted.handle.stack
    .filter((layer) => layer.route)
    .map((layer) => layer.route.path);
  assert.ok(adminPaths.indexOf('/base-versions') < adminPaths.indexOf('/:id'));
  let error;
  authorize(['super_admin'])({ user: { roles: ['user', 'pic'] } }, {}, (value) => {
    error = value;
  });
  assert.equal(error.statusCode, 403);
  authorize(['super_admin'])({ user: { roles: ['user', 'super_admin'] } }, {}, (value) => {
    error = value;
  });
  assert.equal(error, undefined);
});

test('HTTP public/admin contracts enforce authentication, role scoping, latest relevance and safe errors', async () => {
  mock.method(console, 'error', () => {});
  const people = {
    pic: { id: 'pic', role: 'pic', is_active: true },
    user: { id: 'user', role: 'user', is_active: true },
    multi: { id: 'multi', role: 'user', is_active: true },
    admin: { id: 'admin', role: 'super_admin', is_active: true },
  };
  const rows = [
    updateRow({
      id: '2026-0000000000000099',
      version: '2026.11/1',
      status: 'published',
      publish_at: new Date('2020-01-05'),
      content: { target_roles: ['driver'], driver: block },
    }),
    updateRow({
      id,
      version: '2026.10/4',
      status: 'published',
      publish_at: new Date('2020-01-04'),
      content: { target_roles: ['pic'], pic: block, driver: block },
    }),
    updateRow({
      id: '2026-0000000000000098',
      status: 'published',
      publish_at: new Date('2099-01-01'),
      content,
    }),
    updateRow({
      id: '2026-0000000000000097',
      status: 'withdrawn',
      publish_at: new Date('2020-01-06'),
      content,
    }),
    updateRow({ id: '2026-0000000000000096', status: 'draft', content }),
  ];
  mock.method(jwt, 'verify', (token) => ({ id: token }));
  mock.method(db.User, 'findByPk', async (id) => people[id]);
  mock.method(db.UserRole, 'findAll', async (options) =>
    options.where.user_id === 'multi' ? [{ role: 'pic' }, { role: 'driver' }] : []
  );
  const eligible = (where) => {
    const roles = where[Op.or].flatMap((condition) =>
      JSON.parse(condition.attribute.args[1])
    );
    return rows.filter(
      (row) =>
        row.status === where.status &&
        row.publish_at &&
        row.publish_at <= where.publish_at[Op.lte] &&
        (!where.id || where.id === row.id) &&
        row.content.target_roles.some((role) => roles.includes(role))
    );
  };
  mock.method(db.Update, 'findOne', async (options) => eligible(options.where)[0] ?? null);
  mock.method(db.Update, 'findAndCountAll', async (options) => {
    const matches = eligible(options.where);
    return {
      count: matches.length,
      rows: matches.slice(options.offset, options.offset + options.limit),
    };
  });
  const app = express();
  app.use(express.json());
  app.use('/api/updates', publicRouter);
  app.use('/api/admin', adminRouter);
  app.use(notFoundHandler, errorHandler);
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = async (path, person) => {
    const response = await fetch(`${base}${path}`, {
      headers: person ? { Authorization: `Bearer ${person}` } : {},
    });
    return { status: response.status, body: await response.json() };
  };
  try {
    assert.equal((await request('/api/updates/latest')).status, 401);
    const pic = await request('/api/updates/latest', 'pic');
    assert.equal(pic.status, 200);
    assert.equal(pic.body.data.version, '2026.10/4');
    assert.deepEqual(Object.keys(pic.body.data.content), ['pic']);
    const multi = await request('/api/updates?limit=1&page=2', 'multi');
    assert.equal(multi.body.data.pagination.totalData, 2);
    assert.equal(multi.body.data.rows[0].id, id);
    assert.equal((await request(`/api/updates/${id}`, 'user')).status, 404);
    assert.equal((await request('/api/updates/latest', 'user')).body.data, null);
    assert.equal((await request('/api/updates?limit=101', 'pic')).status, 400);
    assert.equal((await request('/api/admin/updates', 'pic')).status, 403);
    assert.equal((await request('/api/updates/invalid', 'pic')).status, 400);
    rows.push(
      updateRow({
        id: '2026-0000000000000095',
        status: 'published',
        publish_at: new Date('2020-01-07'),
        content: { target_roles: ['all'], general: block, super_admin: block },
      })
    );
    const all = await request('/api/updates/latest', 'user');
    assert.deepEqual(all.body.data.target_roles, ['all']);
    assert.deepEqual(Object.keys(all.body.data.content), ['general']);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('HTTP super admin can create, inspect, schedule, cancel, correct, withdraw and delete drafts', async () => {
  mock.method(console, 'error', () => {});
  mock.method(jwt, 'verify', () => ({ id: admin.id }));
  mock.method(db.User, 'findByPk', async () => ({
    ...admin,
    role: 'super_admin',
    is_active: true,
  }));
  mock.method(db.UserRole, 'findAll', async () => []);
  const row = updateRow();
  mockMutation(row);
  mock.method(db.Update, 'findOne', async () => null);
  mock.method(db.Update, 'create', async (values) => Object.assign(row, values));
  mock.method(db.Update, 'findAll', async () => [
    { base_version: '2026.10', latest_release_number: '1' },
  ]);
  mock.method(db.Update, 'findAndCountAll', async () => ({ rows: [row], count: 1 }));
  const app = express();
  app.use(express.json());
  app.use('/api/admin', adminRouter);
  app.use(notFoundHandler, errorHandler);
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/admin/updates`;
  const request = async (method, path = '', body) => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: {
        Authorization: 'Bearer fixture-admin',
        'Content-Type': 'application/json',
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: response.status, body: await response.json() };
  };
  try {
    const created = await request('POST', '', {
      mode: 'new',
      base_version: '2026.10',
      title: 'Judul',
      content,
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.version, '2026.10/1');
    assert.equal(created.body.data.created_by.id, admin.id);
    const versions = await request('GET', '/base-versions');
    assert.deepEqual(versions.body.data.rows, [
      { base_version: '2026.10', latest_release_number: 1 },
    ]);
    const list = await request('GET', '?status=draft&q=Judul');
    assert.equal(list.body.data.pagination.totalData, 1);
    assert.equal(list.body.data.rows[0].content, undefined);
    assert.deepEqual((await request('GET', `/${id}`)).body.data.content, content);
    assert.equal(
      (await request('PATCH', `/${id}`, { title: 'Koreksi draft' })).body.data.title,
      'Koreksi draft'
    );
    const scheduled = await request('POST', `/${id}/publish`, {
      publish_at: '2099-01-01T08:00:00+07:00',
    });
    assert.equal(scheduled.body.data.publication_state, 'scheduled');
    assert.equal(
      (await request('POST', `/${id}/cancel-schedule`)).body.data.publication_state,
      'draft'
    );
    assert.equal(
      (await request('POST', `/${id}/publish`)).body.data.publication_state,
      'published'
    );
    assert.equal(
      (await request('PATCH', `/${id}`, { title: 'Koreksi aktif' })).body.data.version,
      '2026.10/1'
    );
    assert.equal(
      (
        await request('PATCH', `/${id}`, {
          content: { target_roles: ['driver'], driver: block },
        })
      ).status,
      409
    );
    assert.equal(
      (await request('POST', `/${id}/withdraw`)).body.data.publication_state,
      'withdrawn'
    );
    assert.equal((await request('DELETE', `/${id}`)).status, 409);
    assert.equal((await request('POST', `/${id}/publish`)).status, 409);
    assert.equal((await request('PATCH', `/${id}`, { version: '2026.11/1' })).status, 400);
    assert.equal(
      (
        await request('POST', '?roles=super_admin', {
          mode: 'new',
          base_version: '2026.10',
          title: 'Judul',
          content,
        })
      ).status,
      400
    );
    row.status = 'draft';
    row.publish_at = null;
    const deleted = await request('DELETE', `/${id}`);
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data, null);
    assert.equal(row.deleted, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
