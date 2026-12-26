import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { afterEach, mock, test } from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';

import db from '#database/models/index';
import * as flowRepository from '#modules/berita-acara/ba-approval-flow/ba-approval-flow.repository';
import flowRouter from '#modules/berita-acara/ba-approval-flow/ba-approval-flow.route';
import * as flowService from '#modules/berita-acara/ba-approval-flow/ba-approval-flow.service';
import { createFlowSchema } from '#modules/berita-acara/ba-approval-flow/ba-approval-flow.validation';
import * as mappingRepository from '#modules/berita-acara/ba-pic-mapping/ba-pic-mapping.repository';
import mappingRouter from '#modules/berita-acara/ba-pic-mapping/ba-pic-mapping.route';
import * as mappingService from '#modules/berita-acara/ba-pic-mapping/ba-pic-mapping.service';
import {
  createMappingSchema,
  patchMappingSchema,
} from '#modules/berita-acara/ba-pic-mapping/ba-pic-mapping.validation';
import * as typeRepository from '#modules/berita-acara/ba-type/ba-type.repository';
import typeRouter from '#modules/berita-acara/ba-type/ba-type.route';
import { createTypeSchema } from '#modules/berita-acara/ba-type/ba-type.validation';
import * as userRoleRepository from '#modules/berita-acara/ba-user-role/ba-user-role.repository';
import userRoleRouter from '#modules/berita-acara/ba-user-role/ba-user-role.route';
import * as userRoleService from '#modules/berita-acara/ba-user-role/ba-user-role.service';
import {
  idParamsSchema as userRoleIdParamsSchema,
  replaceUserRolesSchema,
} from '#modules/berita-acara/ba-user-role/ba-user-role.validation';
import router from '#modules/berita-acara/berita-acara.route';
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
      return Object.fromEntries(
        Object.entries(this).filter(([, value]) => typeof value !== 'function')
      );
    },
  };
}

function mockTransaction() {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.AdminActionLog, 'create', async (values) => values);
}

function mockValidSteps() {
  mock.method(flowRepository, 'findBaApprovalFlowSteps', async () => [step]);
  mock.method(userRoleRepository, 'findUserById', async () => ({ is_active: true }));
  mock.method(userRoleRepository, 'findBaUserRoleByUserIdAndRole', async () => ({
    role: 'verificator',
  }));
}

test('validasi type, flow dan mapping menjaga format dan field sistem', () => {
  const typePayload = {
    code: 'BA_FAT',
    name: 'BA FAT',
    is_document_template: true,
    image_management_id: 1,
    fields: [{ key: 'customer_name', label: 'Customer', type: 'string', required: true }],
  };
  assert.equal(createTypeSchema.safeParse(typePayload).success, true);
  assert.equal(createTypeSchema.safeParse({
    code: 'BA_FORM', name: 'BA Form', is_document_template: false, fields: [],
  }).success, true);
  assert.equal(createTypeSchema.safeParse({
    code: 'BA_DOC', name: 'BA Dokumen', is_document_template: true, fields: [],
  }).success, false);
  assert.equal(createTypeSchema.safeParse({
    ...typePayload,
    fields: [{
      key: 'decision', label: 'Keputusan', type: 'select', required: true,
      options: ['Setuju', 'Tolak'],
    }],
  }).success, true);
  assert.equal(createTypeSchema.safeParse({
    ...typePayload,
    fields: [{
      key: 'decision', label: 'Keputusan', type: 'select', required: true,
      options: ['Setuju', 'Setuju'],
    }],
  }).success, false);
  assert.equal(
    createTypeSchema.safeParse({ ...typePayload, image_management_id: 'bukan-id' }).success,
    false
  );
  assert.equal(
    createTypeSchema.safeParse({
      ...typePayload,
      fields: [{ ...typePayload.fields[0], key: 'ba_number' }],
    }).success,
    false
  );
  assert.equal(
    createTypeSchema.safeParse({
      ...typePayload,
      fields: [...typePayload.fields, ...typePayload.fields],
    }).success,
    false
  );
  const flowPayload = {
    ba_type_id: 1,
    name: 'Flow',
    steps: [{ sequence: 1, label: 'Verifikasi', role: 'verificator', position: 'Manager Finance' }],
  };
  assert.equal(createFlowSchema.parse(flowPayload).ba_type_id, '1');
  assert.equal(createFlowSchema.parse(flowPayload).steps[0].position, 'Manager Finance');
  assert.equal(
    createFlowSchema.parse({
      ...flowPayload,
      steps: [{ sequence: 1, label: 'Verifikasi', role: 'verificator' }],
    }).steps[0].position,
    ''
  );
  assert.equal(
    createFlowSchema.safeParse({
      ...flowPayload,
      steps: [{ ...flowPayload.steps[0], position: 'x'.repeat(101) }],
    }).success,
    false
  );
  assert.equal(
    createFlowSchema.safeParse({
      ...flowPayload,
      steps: [...flowPayload.steps, ...flowPayload.steps],
    }).success,
    false
  );
  const mappingPayload = {
    ba_approval_flow_id: 1,
    name: 'PIC',
    steps: [{ ba_approval_flow_step_id: 5, user_id: 'user' }],
  };
  assert.equal(
    createMappingSchema.safeParse({ ...mappingPayload, steps: [] }).success,
    true
  );
  assert.equal(
    createMappingSchema.parse(mappingPayload).steps[0].ba_approval_flow_step_id,
    '5'
  );
  assert.equal(
    createMappingSchema.safeParse({
      ...mappingPayload,
      steps: [...mappingPayload.steps, ...mappingPayload.steps],
    }).success,
    false
  );
  assert.equal(patchMappingSchema.safeParse({}).success, false);
  assert.equal(
    replaceUserRolesSchema.safeParse({
      roles: ['creator', 'verificator'],
      expected_roles: [],
    }).success,
    true
  );
  assert.equal(
    replaceUserRolesSchema.safeParse({ roles: ['creator', 'creator'], expected_roles: [] })
      .success,
    false
  );
  assert.equal(
    replaceUserRolesSchema.safeParse({ roles: [], expected_roles: [] }).success,
    true
  );
  assert.equal(
    userRoleIdParamsSchema.safeParse({ id: '18446744073709551616' }).success,
    false
  );
});

test('semua route pengaturan memeriksa autentikasi dan role super_admin', () => {
  for (const moduleRouter of [userRoleRouter, typeRouter, flowRouter, mappingRouter]) {
    for (const layer of moduleRouter.stack) {
      const handlers = layer.route.stack;
      assert.equal(handlers[0].handle, authenticate, layer.route.path);
      let outcome;
      handlers[1].handle({ user: { roles: ['user'] } }, {}, (error) => {
        outcome = error;
      });
      assert.equal(outcome.statusCode, 403, layer.route.path);
      let allowed = false;
      handlers[1].handle({ user: { roles: ['super_admin'] } }, {}, (error) => {
        allowed = !error;
      });
      assert.equal(allowed, true, layer.route.path);
    }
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
    id: 'test-user',
    role: activeRole,
    is_active: true,
    default_location_id: null,
  }));
  mock.method(db.UserRole, 'findAll', async () => []);
  mock.method(typeRepository, 'findAllBaTypes', async () => [{ id: '1', code: 'BA_FAT' }]);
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
    method: 'POST',
    headers,
    body: JSON.stringify({ ba_type_id: 1, name: 'Flow', steps: [] }),
  });
  assert.equal(invalid.status, 400);
});

test('mapping default harus lengkap dan tetap default saat dipilih ulang', async () => {
  mockTransaction();
  mockValidSteps();
  const flow = row({ id: '2', ba_type_id: '1' });
  const item = row({
    id: '3',
    ba_approval_flow_id: '2',
    is_default: true,
    status: 'active',
  });
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => flow);
  mock.method(mappingRepository, 'findBaPicMappingById', async () => item);
  mock.method(mappingRepository, 'findBaPicMappingSteps', async () => [
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  let excluded;
  mock.method(mappingRepository, 'clearDefaultBaPicMappings', async (flowId, exceptId) => {
    excluded = exceptId;
  });
  mock.method(mappingRepository, 'updateBaPicMapping', async (target, values) =>
    Object.assign(target, values)
  );
  const result = await mappingService.setDefaultBaPicMapping(actor, item.id);
  assert.equal(result.is_default, true);
  assert.equal(result.status, 'active');
  assert.equal(excluded, item.id);
  assert.equal(result.steps.length, 1);
});

test('mapping default mengaktifkan flow default setelah validasi', async () => {
  mockTransaction();
  mockValidSteps();
  const flow = row({ id: '2', is_default: true, status: 'draft' });
  const item = row({ id: '3', ba_approval_flow_id: '2', status: 'active' });
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => flow);
  mock.method(mappingRepository, 'findBaPicMappingById', async () => item);
  mock.method(mappingRepository, 'findBaPicMappingSteps', async () => [
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  mock.method(mappingRepository, 'clearDefaultBaPicMappings', async () => {});
  mock.method(mappingRepository, 'updateBaPicMapping', async (target, values) =>
    Object.assign(target, values)
  );
  mock.method(flowRepository, 'updateBaApprovalFlow', async (target, values) =>
    Object.assign(target, values)
  );
  await mappingService.setDefaultBaPicMapping(actor, item.id);
  assert.equal(flow.status, 'active');
});

test('mapping menolak step asing dan PIC yang tidak memiliki role', async () => {
  mockTransaction();
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => row({ id: '2' }));
  mock.method(flowRepository, 'findBaApprovalFlowSteps', async () => [step]);
  mock.method(userRoleRepository, 'findUserById', async () => ({ is_active: true }));
  mock.method(userRoleRepository, 'findBaUserRoleByUserIdAndRole', async () => null);
  await assert.rejects(
    mappingService.createBaPicMapping(actor, {
      ba_approval_flow_id: '2',
      name: 'PIC',
      steps: [{ ba_approval_flow_step_id: '6', user_id: 'user' }],
    }),
    (error) => error.statusCode === 400 && /tidak sesuai dengan flow/.test(error.message)
  );
  await assert.rejects(
    mappingService.createBaPicMapping(actor, {
      ba_approval_flow_id: '2',
      name: 'PIC',
      steps: [{ ba_approval_flow_step_id: '5', user_id: 'user' }],
    }),
    (error) => error.statusCode === 400 && /Role PIC/.test(error.message)
  );
});

test('flow tanpa mapping default dapat dipilih sebagai default dalam draft', async () => {
  mockTransaction();
  const item = row({ id: '2', ba_type_id: '1', is_default: false });
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => item);
  mock.method(typeRepository, 'findBaTypeById', async () => type);
  mock.method(mappingRepository, 'findDefaultBaPicMappingByFlowId', async () => null);
  mock.method(flowRepository, 'clearDefaultBaApprovalFlows', async () => {});
  mock.method(flowRepository, 'updateBaApprovalFlow', async (target, values) =>
    Object.assign(target, values)
  );
  mock.method(flowRepository, 'findBaApprovalFlowSteps', async () => []);
  const result = await flowService.setDefaultBaApprovalFlow(actor, item.id);
  assert.equal(result.is_default, true);
  assert.equal(result.status, 'draft');
});

test('flow default dipilih ulang tanpa menghapus default miliknya', async () => {
  mockTransaction();
  mockValidSteps();
  const item = row({ id: '2', ba_type_id: '1', is_default: true, status: 'active' });
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => item);
  mock.method(typeRepository, 'findBaTypeById', async () => type);
  mock.method(mappingRepository, 'findDefaultBaPicMappingByFlowId', async () => ({
    id: '3',
    status: 'active',
  }));
  mock.method(mappingRepository, 'findBaPicMappingSteps', async () => [
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  let excluded;
  mock.method(flowRepository, 'clearDefaultBaApprovalFlows', async (typeId, exceptId) => {
    excluded = exceptId;
  });
  mock.method(flowRepository, 'updateBaApprovalFlow', async (target, values) =>
    Object.assign(target, values)
  );
  const result = await flowService.setDefaultBaApprovalFlow(actor, item.id);
  assert.equal(result.is_default, true);
  assert.equal(excluded, item.id);
});

test('membuat mapping menggunakan versi berikutnya dan mencatat step dalam audit', async () => {
  mockTransaction();
  mockValidSteps();
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => row({ id: '2' }));
  mock.method(mappingRepository, 'findLatestBaPicMappingByFlowId', async () => ({
    version: 1,
  }));
  mock.method(mappingRepository, 'createBaPicMapping', async (values) =>
    row({ id: '3', ...values })
  );
  let savedSteps;
  mock.method(mappingRepository, 'createBaPicMappingSteps', async (mappingId, items) => {
    savedSteps = items;
  });
  mock.method(mappingRepository, 'findBaPicMappingSteps', async () => savedSteps);
  const result = await mappingService.createBaPicMapping(actor, {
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
  mock.method(typeRepository, 'findBaTypeById', async () => type);
  mock.method(flowRepository, 'findDefaultBaApprovalFlowByTypeId', async () => null);
  mock.method(flowRepository, 'createBaApprovalFlow', async (values) =>
    row({ id: '2', ...values })
  );
  let savedSteps;
  mock.method(flowRepository, 'createBaApprovalFlowSteps', async (flowId, items) => {
    savedSteps = items;
  });
  mock.method(flowRepository, 'findBaApprovalFlowSteps', async () => savedSteps);
  const input = [{ sequence: 1, label: 'Verifikasi', role: 'verificator', position: 'Manager Finance' }];
  const result = await flowService.createBaApprovalFlow(actor, {
    ba_type_id: '1',
    name: 'Flow',
    steps: input,
  });
  assert.deepEqual(result.steps, input);
  assert.equal(result.is_default, true);
  const auditValues = db.AdminActionLog.create.mock.calls[0].arguments[0];
  assert.deepEqual(auditValues.after_data.steps, input);
});

test('flow baru tidak menggantikan default yang sudah ada', async () => {
  mockTransaction();
  mock.method(typeRepository, 'findBaTypeById', async () => type);
  mock.method(flowRepository, 'findDefaultBaApprovalFlowByTypeId', async () => ({
    id: '1',
  }));
  mock.method(flowRepository, 'createBaApprovalFlow', async (values) =>
    row({ id: '2', ...values })
  );
  mock.method(flowRepository, 'createBaApprovalFlowSteps', async () => {});
  mock.method(flowRepository, 'findBaApprovalFlowSteps', async () => []);
  const result = await flowService.createBaApprovalFlow(actor, {
    ba_type_id: '1',
    name: 'Flow',
    steps: [],
  });
  assert.equal(result.is_default, false);
});

test('role yang masih digunakan mapping tidak dapat dihapus', async () => {
  mockTransaction();
  const item = row({ id: '7', user_id: 'pic', role: 'verificator' });
  mock.method(userRoleRepository, 'findBaUserRoleById', async () => item);
  mock.method(userRoleRepository, 'findUserById', async () => ({
    id: 'pic',
    is_active: true,
  }));
  mock.method(userRoleRepository, 'findBaPicAssignmentByUserIdAndRole', async () => ({
    id: '9',
  }));
  await assert.rejects(
    userRoleService.deleteBaUserRole(actor, item.id),
    (error) => error.statusCode === 409
  );
});

test('mengganti role user menyimpan dua role dalam satu transaksi', async () => {
  mockTransaction();
  mock.method(userRoleRepository, 'findUserById', async () => ({
    id: 'user',
    is_active: true,
  }));
  const rows = [];
  mock.method(userRoleRepository, 'findBaUserRolesByUserId', async () => rows);
  mock.method(userRoleRepository, 'createBaUserRole', async (values) => {
    const item = row({ id: String(rows.length + 1), ...values });
    rows.push(item);
    return item;
  });
  const result = await userRoleService.replaceBaUserRoles(
    actor,
    'user',
    ['creator', 'verificator'],
    []
  );
  assert.deepEqual(
    result.map((item) => item.role),
    ['creator', 'verificator']
  );
  assert.equal(db.sequelize.transaction.mock.callCount(), 1);
  assert.equal(db.AdminActionLog.create.mock.callCount(), 2);
});

test('role yang digunakan mapping menolak seluruh perubahan sebelum menghapus atau menambah', async () => {
  mockTransaction();
  const existing = row({ id: '1', user_id: 'user', role: 'verificator' });
  mock.method(userRoleRepository, 'findUserById', async () => ({
    id: 'user',
    is_active: true,
  }));
  mock.method(userRoleRepository, 'findBaUserRolesByUserId', async () => [existing]);
  mock.method(userRoleRepository, 'findBaPicAssignmentByUserIdAndRole', async () => ({
    id: '9',
  }));
  const remove = mock.method(userRoleRepository, 'deleteBaUserRole', async () => {});
  const create = mock.method(userRoleRepository, 'createBaUserRole', async () => {});
  await assert.rejects(
    userRoleService.replaceBaUserRoles(actor, 'user', ['creator'], ['verificator']),
    (error) => error.statusCode === 409
  );
  assert.equal(remove.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
});

test('perubahan role dari admin lain tidak tertimpa data lama', async () => {
  mockTransaction();
  mock.method(userRoleRepository, 'findUserById', async () => ({
    id: 'user',
    is_active: true,
  }));
  mock.method(userRoleRepository, 'findBaUserRolesByUserId', async () => [
    row({ id: '1', user_id: 'user', role: 'creator' }),
  ]);
  const remove = mock.method(userRoleRepository, 'deleteBaUserRole', async () => {});
  const create = mock.method(userRoleRepository, 'createBaUserRole', async () => {});
  await assert.rejects(
    userRoleService.replaceBaUserRoles(actor, 'user', ['verificator'], []),
    (error) => error.statusCode === 409
  );
  assert.equal(remove.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
});

test('flow dan mapping yang digunakan tidak dapat mengganti step', async () => {
  mockTransaction();
  const flow = row({ id: '2', ba_type_id: '1', is_default: false });
  const mapping = row({ id: '3', ba_approval_flow_id: '2', is_default: false });
  mock.method(flowRepository, 'findBaApprovalFlowById', async () => flow);
  mock.method(typeRepository, 'findBaTypeById', async () => type);
  mock.method(flowRepository, 'countBaApprovalFlowMappings', async () => 1);
  mock.method(mappingRepository, 'findBaPicMappingById', async () => mapping);
  mock.method(mappingRepository, 'countBaPicMappingRecords', async () => 1);
  await assert.rejects(
    flowService.patchBaApprovalFlow(actor, flow.id, { steps: [step] }),
    (error) => error.statusCode === 409
  );
  await assert.rejects(
    mappingService.patchBaPicMapping(actor, mapping.id, { steps: [] }),
    (error) => error.statusCode === 409
  );
});
