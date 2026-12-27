import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';

const moduleUrl = (path) => new URL(`../src/${path}`, import.meta.url);
const transaction = { LOCK: { UPDATE: 'UPDATE' } };
let item;
let recordCount;
let calls;

if (typeof mock.module !== 'function') {
  test('hapus mapping', { skip: 'Memerlukan --experimental-test-module-mocks' }, () => {});
} else {
  mock.module(moduleUrl('config/db.config.js'), {
    exports: { default: { transaction: async (callback) => callback(transaction) } },
  });
  mock.module(moduleUrl('modules/berita-acara/ba-admin.helper.js'), {
    exports: {
      toPlain: (value) => value,
      requireItem: (value) => value,
      auditBaAdminAction: async (...args) => calls.push(['audit', ...args]),
    },
  });
  mock.module(
    moduleUrl('modules/berita-acara/ba-approval-flow/ba-approval-flow.repository.js'),
    {
      exports: {
        findBaApprovalFlowById: async () => ({ id: '2' }),
        findBaApprovalFlowSteps: async () => [],
      },
    }
  );
  mock.module(moduleUrl('modules/berita-acara/ba-user-role/ba-user-role.repository.js'), {
    exports: {},
  });
  mock.module(
    moduleUrl('modules/berita-acara/ba-pic-mapping/ba-pic-mapping.repository.js'),
    {
      exports: {
        findBaPicMappingById: async () => item,
        countBaPicMappingRecords: async () => recordCount,
        findBaPicMappingSteps: async () => [],
        deleteBaPicMappingSteps: async (id, tx) => calls.push(['steps', id, tx]),
        deleteBaPicMapping: async (value, tx) => calls.push(['mapping', value.id, tx]),
      },
    }
  );

  const { deleteBaPicMapping } =
    await import('../src/modules/berita-acara/ba-pic-mapping/ba-pic-mapping.service.js');

  beforeEach(() => {
    item = { id: '3', ba_approval_flow_id: '2', is_default: false };
    recordCount = 0;
    calls = [];
  });

  test('hapus mapping menolak default dan mapping yang sudah dipakai BA', async () => {
    item.is_default = true;
    await assert.rejects(
      deleteBaPicMapping({ id: 'admin' }, item.id),
      /default tidak dapat dihapus/
    );
    item.is_default = false;
    recordCount = 1;
    await assert.rejects(
      deleteBaPicMapping({ id: 'admin' }, item.id),
      /sudah digunakan BA/
    );
    assert.deepEqual(calls, []);
  });

  test('hapus mapping yang belum dipakai menghapus step dan mencatat audit', async () => {
    await deleteBaPicMapping({ id: 'admin' }, item.id);
    assert.deepEqual(calls[0], ['steps', '3', transaction]);
    assert.deepEqual(calls[1], ['mapping', '3', transaction]);
    assert.equal(calls[2][0], 'audit');
    assert.equal(calls[2][2], 'mapping.delete');
  });
}
