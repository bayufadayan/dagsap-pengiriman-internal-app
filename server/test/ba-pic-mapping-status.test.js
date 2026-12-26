import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

import { createMappingSchema } from '../src/modules/berita-acara/ba-pic-mapping/ba-pic-mapping.validation.js';

const moduleUrl = (path) => new URL(`../src/${path}`, import.meta.url);
const transaction = {};
const assignment = { ba_approval_flow_step_id: '5', user_id: 'pic' };
let mapping;
let steps;
let flow;

if (typeof mock.module !== 'function') {
  test('status mapping', { skip: 'Memerlukan --experimental-test-module-mocks' }, () => {});
} else {
  mock.module(moduleUrl('config/db.config.js'), {
    exports: { default: { transaction: async (callback) => callback(transaction) } },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-admin.helper.js'), {
    exports: {
      toPlain: (value) => value,
      requireItem: (value) => value,
      auditBaAdminAction: async () => {},
    },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-approval-flow/ba-approval-flow.repository.js'), {
    exports: {
      findBaApprovalFlowById: async () => flow,
      findBaApprovalFlowSteps: async () => [{ id: '5', role: 'verificator' }],
      updateBaApprovalFlow: async (item, values) => Object.assign(item, values),
    },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-user-role/ba-user-role.repository.js'), {
    exports: {
      findUserById: async () => ({ is_active: true }),
      findBaUserRoleByUserIdAndRole: async () => ({}),
    },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-pic-mapping/ba-pic-mapping.repository.js'), {
    exports: {
      findBaPicMappingById: async () => mapping,
      findLatestBaPicMappingByFlowId: async () => null,
      createBaPicMapping: async (values) => (mapping = { id: '3', ...values }),
      createBaPicMappingSteps: async (_id, values) => { steps = values; },
      findBaPicMappingSteps: async () => steps,
      updateBaPicMapping: async (item, values) => Object.assign(item, values),
      clearDefaultBaPicMappings: async () => {},
    },
  });

  const { createBaPicMapping, patchBaPicMapping, setDefaultBaPicMapping } =
    await import('../src/modules/berita-acara/ba-pic-mapping/ba-pic-mapping.service.js');

  beforeEach(() => {
    mapping = { id: '3', ba_approval_flow_id: '2', status: 'draft', is_default: false };
    steps = [assignment];
    flow = { id: '2', is_default: true, status: 'draft' };
  });

  test('create menerima status Aktif dan menggunakan Draft jika status kosong', async () => {
    const payload = { ba_approval_flow_id: '2', name: 'Mapping', steps: [assignment] };
    assert.equal(createMappingSchema.parse({ ...payload, status: 'active' }).status, 'active');
    assert.equal((await createBaPicMapping({}, payload)).status, 'draft');
    assert.equal((await createBaPicMapping({}, { ...payload, status: 'active' })).status, 'active');
  });

  test('hanya mapping Aktif dapat dijadikan default', async () => {
    await assert.rejects(setDefaultBaPicMapping({}, mapping.id), /harus Aktif/);
    mapping.status = 'inactive';
    await assert.rejects(setDefaultBaPicMapping({}, mapping.id), /harus Aktif/);
    await patchBaPicMapping({}, mapping.id, { status: 'active' });
    const result = await setDefaultBaPicMapping({}, mapping.id);
    assert.equal(result.is_default, true);
    assert.equal(flow.status, 'active');
    await assert.rejects(patchBaPicMapping({}, mapping.id, { status: 'inactive' }), /default tidak dapat/);
  });
}
