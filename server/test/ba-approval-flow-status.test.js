import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

const moduleUrl = (path) => new URL(`../src/${path}`, import.meta.url);
const transaction = {};
let flow;
let defaultMapping;
let validated;
let flowSteps;
let hasRecords;
let hasMappings;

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
      findBaApprovalFlowSteps: async () => flowSteps,
      updateBaApprovalFlow: async (item, values) => Object.assign(item, values),
      clearDefaultBaApprovalFlows: async () => {},
      countBaApprovalFlowRecords: async () => hasRecords,
      countBaApprovalFlowMappings: async () => hasMappings,
      updateBaApprovalFlowStepPermissions: async (items) => {
        items.forEach((item) => Object.assign(flowSteps.find((step) => step.id === item.id), item));
      },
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
    hasRecords = 0;
    hasMappings = 0;
    flowSteps = [
      { id: '4', role: 'creator', sequence: 1 },
      { id: '5', role: 'verificator', sequence: 2 },
    ];
  });

  test('izin step flow yang sudah dipakai dapat diperbarui tanpa mengganti step', async () => {
    hasMappings = 1;
    hasRecords = 1;
    flowSteps = [
      { id: '4', role: 'creator', sequence: 1, label: 'Creator', position: '', can_request_revision: false, can_reject: true },
      { id: '5', role: 'verificator', sequence: 2, label: 'Pemeriksa', position: '', can_request_revision: false, can_reject: true },
    ];
    const updated = await patchBaApprovalFlow({}, flow.id, { steps: [
      { sequence: 1, label: 'Creator', role: 'creator', position: '' },
      { sequence: 2, label: 'Pemeriksa', role: 'verificator', position: '', can_request_revision: true, can_reject: false },
    ] });
    assert.deepEqual(updated.steps.map((step) => step.id), ['4', '5']);
    assert.equal(updated.steps[1].can_request_revision, true);
    assert.equal(updated.steps[1].can_reject, false);
  });

  test('Flow baru selalu Draft', async () => {
    const payload = { ba_type_id: '1', name: 'Flow baru', steps: [{ sequence: 1, role: 'creator' }] };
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

  test('Flow menolak role dan urutan yang salah serta Aktivasi tanpa Verifikator', async () => {
    const payload = { ba_type_id: '1', name: 'Flow baru' };
    await assert.rejects(createBaApprovalFlow({}, {
      ...payload, steps: [{ sequence: 1, role: 'verificator' }],
    }), /pertama wajib Creator/);
    await assert.rejects(patchBaApprovalFlow({}, flow.id, {
      steps: [{ sequence: 1, role: 'creator' }, { sequence: 2, role: 'creator' }],
    }), /berikutnya wajib Verifikator/);
    await assert.rejects(patchBaApprovalFlow({}, flow.id, {
      steps: [{ sequence: 1, role: 'creator' }, { sequence: 3, role: 'verificator' }],
    }), /tanpa jeda/);
    flowSteps = [{ sequence: 1, role: 'creator' }];
    defaultMapping = { id: '3', status: 'active' };
    await assert.rejects(patchBaApprovalFlow({}, flow.id, { status: 'active' }), /minimal satu Verifikator/);
    flow.status = 'active';
    await assert.rejects(setDefaultBaApprovalFlow({}, flow.id), /minimal satu Verifikator/);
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
