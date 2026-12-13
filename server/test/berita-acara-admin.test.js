import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { afterEach, mock, test } from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';

import db from '#database/models/index';
import * as repository from '#modules/berita-acara/admin/ba-admin.repository';
import router from '#modules/berita-acara/admin/ba-admin.route';
import * as service from '#modules/berita-acara/admin/ba-admin.service';
import {
  createFlowSchema,
  createMappingSchema,
  createTypeSchema,
  idParamsSchema,
  patchMappingSchema,
  replaceUserRolesSchema,
} from '#modules/berita-acara/admin/ba-admin.validation';
import { authenticate } from '#shared/middlewares/auth.middleware';
import { errorHandler } from '#shared/middlewares/error.middleware';

afterEach(() => mock.restoreAll());

const actor = { id: 'admin' };
const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const type = { id: '1' };
const step = { id: '5', role: 'verificator', sequence: 1 };

function row(values) {
  return {
    ...values,
    toJSON() {
      return Object.fromEntries(Object.entries(this).filter(([, value]) => typeof value !== 'function'));
    },
  };
}

function mockTransaction() {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.AdminActionLog, 'create', async (values) => values);
}

function mockValidSteps() {
  mock.method(repository.flow, 'steps', async () => [step]);
  mock.method(repository.user, 'find', async () => ({ is_active: true }));
  mock.method(repository.userRole, 'findForUser', async () => ({ role: 'verificator' }));
}

test('validasi type, flow dan mapping menjaga format dan field sistem', () => {
  const typePayload = {
    code: 'BA_FAT', name: 'BA FAT', template_url: 'https://example.test/template.docx',
    fields: [{ key: 'customer_name', label: 'Customer', type: 'string', required: true }],
  };
  assert.equal(createTypeSchema.safeParse(typePayload).success, true);
  assert.equal(createTypeSchema.safeParse({ ...typePayload, template_url: 'bukan-url' }).success, false);
  assert.equal(createTypeSchema.safeParse({ ...typePayload, fields: [{ ...typePayload.fields[0], key: 'ba_number' }] }).success, false);
  assert.equal(createTypeSchema.safeParse({ ...typePayload, fields: [...typePayload.fields, ...typePayload.fields] }).success, false);
  const flowPayload = { ba_type_id: 1, name: 'Flow', steps: [{ sequence: 1, label: 'Verifikasi', role: 'verificator' }] };
  assert.equal(createFlowSchema.parse(flowPayload).ba_type_id, '1');
  assert.equal(createFlowSchema.safeParse({ ...flowPayload, steps: [...flowPayload.steps, ...flowPayload.steps] }).success, false);
  const mappingPayload = { ba_approval_flow_id: 1, name: 'PIC', steps: [{ ba_approval_flow_step_id: 5, user_id: 'user' }] };
  assert.equal(createMappingSchema.parse(mappingPayload).steps[0].ba_approval_flow_step_id, '5');
  assert.equal(createMappingSchema.safeParse({ ...mappingPayload, steps: [...mappingPayload.steps, ...mappingPayload.steps] }).success, false);
  assert.equal(patchMappingSchema.safeParse({}).success, false);
  assert.equal(replaceUserRolesSchema.safeParse({ roles: ['creator', 'verificator'], expected_roles: [] }).success, true);
  assert.equal(replaceUserRolesSchema.safeParse({ roles: ['creator', 'creator'], expected_roles: [] }).success, false);
  assert.equal(replaceUserRolesSchema.safeParse({ roles: [], expected_roles: [] }).success, true);
  assert.equal(idParamsSchema.safeParse({ id: '18446744073709551616' }).success, false);
});

test('semua route pengaturan memeriksa autentikasi dan role super_admin', () => {
  for (const layer of router.stack) {
    const handlers = layer.route.stack;
    assert.equal(handlers[0].handle, authenticate, layer.route.path);
    let outcome;
    handlers[1].handle({ user: { roles: ['user'] } }, {}, (error) => { outcome = error; });
    assert.equal(outcome.statusCode, 403, layer.route.path);
    let allowed = false;
    handlers[1].handle({ user: { roles: ['super_admin'] } }, {}, (error) => { allowed = !error; });
    assert.equal(allowed, true, layer.route.path);
  }
});

test('HTTP pengaturan BA menolak non-admin dan memvalidasi request', async (context) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-berita-acara';
  context.after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });
  let activeRole = 'user';
  mock.method(db.User, 'findByPk', async () => ({
    id: 'test-user', role: activeRole, is_active: true, default_location_id: null,
  }));
  mock.method(db.UserRole, 'findAll', async () => []);
  mock.method(repository.type, 'list', async () => [{ id: '1', code: 'BA_FAT' }]);
  const app = express();
  app.use(express.json());
  app.use('/api/berita-acara', router);
  app.use(errorHandler);
  const server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  context.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/berita-acara`;
  const token = jwt.sign({ id: 'test-user', role: 'user' }, process.env.JWT_SECRET);
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  assert.equal((await fetch(`${baseUrl}/types`)).status, 401);
  assert.equal((await fetch(`${baseUrl}/types`, { headers })).status, 403);
  activeRole = 'super_admin';
  const response = await fetch(`${baseUrl}/types`, { headers });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data, [{ id: '1', code: 'BA_FAT' }]);
  const invalid = await fetch(`${baseUrl}/flows`, {
    method: 'POST', headers, body: JSON.stringify({ ba_type_id: 1, name: 'Flow', steps: [] }),
  });
  assert.equal(invalid.status, 400);
});

test('mapping default harus lengkap dan tetap default saat dipilih ulang', async () => {
  mockTransaction();
  mockValidSteps();
  const flow = row({ id: '2', ba_type_id: '1' });
  const item = row({ id: '3', ba_approval_flow_id: '2', is_default: true, status: 'active' });
  mock.method(repository.flow, 'find', async () => flow);
  mock.method(repository.mapping, 'find', async () => item);
  mock.method(repository.mapping, 'steps', async () => [{ ba_approval_flow_step_id: '5', user_id: 'pic' }]);
  let excluded;
  mock.method(repository.mapping, 'clearDefault', async (flowId, exceptId) => { excluded = exceptId; });
  mock.method(repository.mapping, 'update', async (target, values) => Object.assign(target, values));
  const result = await service.setDefaultMapping(actor, item.id);
  assert.equal(result.is_default, true);
  assert.equal(result.status, 'active');
  assert.equal(excluded, item.id);
  assert.equal(result.steps.length, 1);
});

test('mapping menolak step asing dan PIC yang tidak memiliki role', async () => {
  mockTransaction();
  mock.method(repository.flow, 'find', async () => row({ id: '2' }));
  mock.method(repository.flow, 'steps', async () => [step]);
  mock.method(repository.user, 'find', async () => ({ is_active: true }));
  mock.method(repository.userRole, 'findForUser', async () => null);
  await assert.rejects(
    service.createMapping(actor, { ba_approval_flow_id: '2', name: 'PIC', steps: [{ ba_approval_flow_step_id: '6', user_id: 'user' }] }),
    (error) => error.statusCode === 400 && /tidak sesuai dengan flow/.test(error.message)
  );
  await assert.rejects(
    service.createMapping(actor, { ba_approval_flow_id: '2', name: 'PIC', steps: [{ ba_approval_flow_step_id: '5', user_id: 'user' }] }),
    (error) => error.statusCode === 400 && /Role PIC/.test(error.message)
  );
});

test('flow default memerlukan mapping default yang aktif', async () => {
  mockTransaction();
  const item = row({ id: '2', ba_type_id: '1', is_default: false });
  mock.method(repository.flow, 'find', async () => item);
  mock.method(repository.type, 'find', async () => type);
  mock.method(repository.mapping, 'findDefault', async () => null);
  await assert.rejects(service.setDefaultFlow(actor, item.id), (error) => error.statusCode === 400);
});

test('flow default dipilih ulang tanpa menghapus default miliknya', async () => {
  mockTransaction();
  mockValidSteps();
  const item = row({ id: '2', ba_type_id: '1', is_default: true, status: 'active' });
  mock.method(repository.flow, 'find', async () => item);
  mock.method(repository.type, 'find', async () => type);
  mock.method(repository.mapping, 'findDefault', async () => ({ id: '3', status: 'active' }));
  mock.method(repository.mapping, 'steps', async () => [{ ba_approval_flow_step_id: '5', user_id: 'pic' }]);
  let excluded;
  mock.method(repository.flow, 'clearDefault', async (typeId, exceptId) => { excluded = exceptId; });
  mock.method(repository.flow, 'update', async (target, values) => Object.assign(target, values));
  const result = await service.setDefaultFlow(actor, item.id);
  assert.equal(result.is_default, true);
  assert.equal(excluded, item.id);
});

test('membuat mapping menggunakan versi berikutnya dan mencatat step dalam audit', async () => {
  mockTransaction();
  mockValidSteps();
  mock.method(repository.flow, 'find', async () => row({ id: '2' }));
  mock.method(repository.mapping, 'latest', async () => ({ version: 1 }));
  mock.method(repository.mapping, 'create', async (values) => row({ id: '3', ...values }));
  let savedSteps;
  mock.method(repository.mapping, 'createSteps', async (mappingId, items) => {
    savedSteps = items;
  });
  mock.method(repository.mapping, 'steps', async () => savedSteps);
  const result = await service.createMapping(actor, {
    ba_approval_flow_id: '2',
    name: 'Mapping baru',
    steps: [{ ba_approval_flow_step_id: '5', user_id: 'pic' }],
  });
  assert.equal(result.version, 2);
  assert.deepEqual(result.steps, savedSteps);
  const auditValues = db.AdminActionLog.create.mock.calls[0].arguments[0];
  assert.deepEqual(auditValues.after_data.steps, savedSteps);
});

test('membuat flow beserta step dan menyimpannya dalam audit', async () => {
  mockTransaction();
  mock.method(repository.type, 'find', async () => type);
  mock.method(repository.flow, 'create', async (values) => row({ id: '2', ...values }));
  let savedSteps;
  mock.method(repository.flow, 'createSteps', async (flowId, items) => { savedSteps = items; });
  mock.method(repository.flow, 'steps', async () => savedSteps);
  const input = [{ sequence: 1, label: 'Verifikasi', role: 'verificator' }];
  const result = await service.createFlow(actor, { ba_type_id: '1', name: 'Flow', steps: input });
  assert.deepEqual(result.steps, input);
  const auditValues = db.AdminActionLog.create.mock.calls[0].arguments[0];
  assert.deepEqual(auditValues.after_data.steps, input);
});

test('role yang masih digunakan mapping tidak dapat dihapus', async () => {
  mockTransaction();
  const item = row({ id: '7', user_id: 'pic', role: 'verificator' });
  mock.method(repository.userRole, 'find', async () => item);
  mock.method(repository.user, 'find', async () => ({ id: 'pic', is_active: true }));
  mock.method(repository.userRole, 'hasAssignments', async () => ({ id: '9' }));
  await assert.rejects(service.deleteUserRole(actor, item.id), (error) => error.statusCode === 409);
});

test('mengganti role user menyimpan dua role dalam satu transaksi', async () => {
  mockTransaction();
  mock.method(repository.user, 'find', async () => ({ id: 'user', is_active: true }));
  const rows = [];
  mock.method(repository.userRole, 'listForUser', async () => rows);
  mock.method(repository.userRole, 'create', async (values) => {
    const item = row({ id: String(rows.length + 1), ...values });
    rows.push(item);
    return item;
  });
  const result = await service.replaceUserRoles(actor, 'user', ['creator', 'verificator'], []);
  assert.deepEqual(result.map((item) => item.role), ['creator', 'verificator']);
  assert.equal(db.sequelize.transaction.mock.callCount(), 1);
  assert.equal(db.AdminActionLog.create.mock.callCount(), 2);
});

test('role yang digunakan mapping menolak seluruh perubahan sebelum menghapus atau menambah', async () => {
  mockTransaction();
  const existing = row({ id: '1', user_id: 'user', role: 'verificator' });
  mock.method(repository.user, 'find', async () => ({ id: 'user', is_active: true }));
  mock.method(repository.userRole, 'listForUser', async () => [existing]);
  mock.method(repository.userRole, 'hasAssignments', async () => ({ id: '9' }));
  const remove = mock.method(repository.userRole, 'remove', async () => {});
  const create = mock.method(repository.userRole, 'create', async () => {});
  await assert.rejects(
    service.replaceUserRoles(actor, 'user', ['creator'], ['verificator']),
    (error) => error.statusCode === 409
  );
  assert.equal(remove.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
});

test('perubahan role dari admin lain tidak tertimpa data lama', async () => {
  mockTransaction();
  mock.method(repository.user, 'find', async () => ({ id: 'user', is_active: true }));
  mock.method(repository.userRole, 'listForUser', async () => [row({ id: '1', user_id: 'user', role: 'creator' })]);
  const remove = mock.method(repository.userRole, 'remove', async () => {});
  const create = mock.method(repository.userRole, 'create', async () => {});
  await assert.rejects(
    service.replaceUserRoles(actor, 'user', ['verificator'], []),
    (error) => error.statusCode === 409
  );
  assert.equal(remove.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
});

test('flow dan mapping yang digunakan tidak dapat mengganti step', async () => {
  mockTransaction();
  const flow = row({ id: '2', ba_type_id: '1', is_default: false });
  const mapping = row({ id: '3', ba_approval_flow_id: '2', is_default: false });
  mock.method(repository.flow, 'find', async () => flow);
  mock.method(repository.type, 'find', async () => type);
  mock.method(repository.flow, 'countMappings', async () => 1);
  mock.method(repository.mapping, 'find', async () => mapping);
  mock.method(repository.mapping, 'countRecords', async () => 1);
  await assert.rejects(service.patchFlow(actor, flow.id, { steps: [step] }), (error) => error.statusCode === 409);
  await assert.rejects(service.patchMapping(actor, mapping.id, { steps: [] }), (error) => error.statusCode === 409);
});
