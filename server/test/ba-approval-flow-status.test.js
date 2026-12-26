import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

const moduleUrl = (path) => new URL(`../src/${path}`, import.meta.url);
const transaction = {};
let flow;
let defaultMapping;
let validated;

if (typeof mock.module !== 'function') {
  test('status Flow', { skip: 'Memerlukan --experimental-test-module-mocks' }, () => {});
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
  mock.module(moduleUrl('modules/berita-acara/ba-type/ba-type.repository.js'), {
    exports: { findBaTypeById: async () => ({ id: '1' }) },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-approval-flow/ba-approval-flow.repository.js'), {
    exports: {
      findAllBaApprovalFlows: async () => [{ ...flow, mappings: defaultMapping ? [defaultMapping] : [] }],
      findBaApprovalFlowById: async () => flow,
      findDefaultBaApprovalFlowByTypeId: async () => flow.is_default ? flow : null,
      createBaApprovalFlow: async (values) => (flow = { id: '2', ...values }),
      createBaApprovalFlowSteps: async () => {},
      findBaApprovalFlowSteps: async () => [{ id: '5', role: 'creator', sequence: 1 }],
      updateBaApprovalFlow: async (item, values) => Object.assign(item, values),
      clearDefaultBaApprovalFlows: async () => {},
    },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-pic-mapping/ba-pic-mapping.repository.js'), {
    exports: {
      findDefaultBaPicMappingByFlowId: async () => defaultMapping,
      findBaPicMappingSteps: async () => [{ ba_approval_flow_step_id: '5' }],
    },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-pic-mapping/ba-pic-mapping.service.js'), {
    exports: { validateBaMappingSteps: async () => { validated = true; } },
  });

  const { createBaApprovalFlow, listBaApprovalFlows, patchBaApprovalFlow, setDefaultBaApprovalFlow } =
    await import('../src/modules/berita-acara/ba-approval-flow/ba-approval-flow.service.js');

  beforeEach(() => {
    flow = { id: '2', ba_type_id: '1', name: 'Flow', status: 'draft', is_default: false };
    defaultMapping = null;
    validated = false;
  });

  test('Flow baru selalu Draft', async () => {
    const payload = { ba_type_id: '1', name: 'Flow baru', steps: [] };
    await assert.rejects(createBaApprovalFlow({}, { ...payload, status: 'active' }), /Draft/);
    assert.equal((await createBaApprovalFlow({}, payload)).status, 'draft');
  });

  test('Aktif memerlukan mapping default Aktif dan valid', async () => {
    await assert.rejects(patchBaApprovalFlow({}, flow.id, { status: 'active' }), /mapping default/);
    defaultMapping = { id: '3', status: 'inactive' };
    await assert.rejects(patchBaApprovalFlow({}, flow.id, { status: 'active' }), /mapping default/);
    defaultMapping.status = 'active';
    assert.equal((await patchBaApprovalFlow({}, flow.id, { status: 'active' })).status, 'active');
    assert.equal(validated, true);
  });

  test('Flow Default tidak dapat diturunkan statusnya', async () => {
    flow.is_default = true;
    flow.status = 'active';
    await assert.rejects(patchBaApprovalFlow({}, flow.id, { status: 'inactive' }), /Flow Default/);
    await assert.rejects(patchBaApprovalFlow({}, flow.id, { status: 'draft' }), /Flow Default/);
    assert.equal((await patchBaApprovalFlow({}, flow.id, { name: 'Nama baru' })).name, 'Nama baru');
  });

  test('Set Default memerlukan Flow dan mapping default yang Aktif', async () => {
    defaultMapping = { id: '3', status: 'active' };
    await assert.rejects(setDefaultBaApprovalFlow({}, flow.id), /Flow harus Aktif/);
    flow.status = 'active';
    defaultMapping.status = 'draft';
    await assert.rejects(setDefaultBaApprovalFlow({}, flow.id), /mapping default/);
    defaultMapping.status = 'active';
    assert.equal((await setDefaultBaApprovalFlow({}, flow.id)).is_default, true);
    assert.equal(validated, true);
  });

  test('daftar Flow memuat status mapping default tanpa daftar mapping', async () => {
    defaultMapping = { id: '3', status: 'active' };
    const [result] = await listBaApprovalFlows('1');
    assert.equal(result.default_mapping_status, 'active');
    assert.equal('mappings' in result, false);
  });
}
