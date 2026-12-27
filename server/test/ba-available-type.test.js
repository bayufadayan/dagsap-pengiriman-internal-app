import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import {
  getAvailableBaType,
  listAvailableBaTypes,
} from '#modules/berita-acara/ba-record/ba-record.service';
import { baTypeIdParamsSchema } from '#modules/berita-acara/ba-record/ba-record.validation';

afterEach(() => mock.restoreAll());

test('endpoint hanya mengizinkan role creator', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'verificator' }]);
  await assert.rejects(listAvailableBaTypes('user'), (error) => error.statusCode === 403);
  await assert.rejects(
    getAvailableBaType('user', '1'),
    (error) => error.statusCode === 403
  );
});

test('daftar type aktif menunjukkan konfigurasi default yang siap', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  let typeQuery;
  mock.method(db.BaType, 'findAll', async (query) => {
    typeQuery = query;
    return [
      { id: '1', code: 'FAT', name: 'BA FAT', number_prefix: 'BA/PT.DEE/FAT/' },
      { id: '2', code: 'PPIC', name: 'BA PPIC', number_prefix: 'BA/PT.DEE/PPIC/' },
    ];
  });
  mock.method(db.BaApprovalFlow, 'findOne', async ({ where }) =>
    where.ba_type_id === '1' ? { id: '10', status: 'active' } : null
  );
  mock.method(db.BaPicMapping, 'findOne', async () => ({ id: '20', status: 'active' }));
  mock.method(db.BaPicMappingStep, 'findAll', async () => [
    { ba_approval_flow_step_id: '30', user_id: 'pic' },
  ]);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => [
    { id: '30', role: 'verificator' },
  ]);
  mock.method(db.User, 'findByPk', async () => ({ is_active: true }));
  mock.method(db.BaUserRole, 'findOne', async () => ({ role: 'verificator' }));
  const result = await listAvailableBaTypes('user');
  assert.equal(typeQuery.where.status, 'active');
  assert.equal(result[0].is_ready, true);
  assert.equal(result[1].is_ready, false);
  assert.match(result[1].reason, /Flow default/);
});

test('detail type tidak aktif ditolak dan ID divalidasi', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  mock.method(db.BaType, 'findOne', async ({ where }) => {
    assert.equal(where.status, 'active');
    return null;
  });
  await assert.rejects(
    getAvailableBaType('user', '1'),
    (error) => error.statusCode === 404
  );
  assert.equal(baTypeIdParamsSchema.safeParse({ id: '1' }).success, true);
  assert.equal(baTypeIdParamsSchema.safeParse({ id: '0' }).success, false);
  assert.equal(
    baTypeIdParamsSchema.safeParse({ id: '18446744073709551616' }).success,
    false
  );
});

test('mapping tanpa PIC valid ditandai belum siap', async () => {
  mock.method(db.BaApprovalFlow, 'findOne', async () => ({ id: '10', status: 'active' }));
  mock.method(db.BaPicMapping, 'findOne', async () => ({ id: '20', status: 'active' }));
  mock.method(db.BaPicMappingStep, 'findAll', async () => []);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => [
    { id: '30', role: 'creator' },
    { id: '31', role: 'verificator' },
  ]);
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  mock.method(db.BaType, 'findOne', async () => ({
    id: '1',
    code: 'FAT',
    name: 'BA FAT',
    number_prefix: 'BA/PT.DEE/FAT/',
    template_url: 'url',
    fields: [],
  }));
  const result = await getAvailableBaType('user', '1');
  assert.equal(result.is_ready, false);
  assert.match(result.reason, /Mapping PIC/);
  assert.equal(result.template_url, 'url');
});
