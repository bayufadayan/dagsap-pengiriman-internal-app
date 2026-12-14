import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { listMyBaRecords } from '#modules/berita-acara/ba-record/ba-record.service';
import { listBaRecordsQuerySchema } from '#modules/berita-acara/ba-record/ba-record.validation';

afterEach(() => mock.restoreAll());

test('validasi view daftar BA', () => {
  assert.equal(listBaRecordsQuerySchema.safeParse({ view: 'mine' }).success, true);
  assert.equal(listBaRecordsQuerySchema.safeParse({ view: 'verification' }).success, true);
  assert.equal(listBaRecordsQuerySchema.safeParse({ view: 'all' }).success, false);
});

test('BA Saya hanya diambil untuk creator yang login', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  let options;
  mock.method(db.BaRecord, 'findAll', async (query) => {
    options = query;
    return [];
  });
  await listMyBaRecords('bayu', 'mine');
  assert.equal(options.where.creator_id, 'bayu');
  await assert.rejects(
    listMyBaRecords('bayu', 'verification'),
    (error) => error.statusCode === 403
  );
});

test('verifikasi hanya mengembalikan step yang ditugaskan dan masih berlaku', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'verificator' }]);
  const record = {
    id: 1,
    status: 'pending',
    mapping: { steps: [{ ba_approval_flow_step_id: 2 }] },
  };
  let options;
  mock.method(db.BaApproval, 'findAll', async (query) => {
    options = query;
    return [
      { id: 1, status: 'pending', ba_approval_flow_step_id: 2, record },
      { id: 2, status: 'pending', ba_approval_flow_step_id: 3, record },
      {
        id: 3,
        status: 'pending',
        ba_approval_flow_step_id: 2,
        record: { ...record, status: 'rejected' },
      },
      {
        id: 4,
        status: 'approved',
        ba_approval_flow_step_id: 2,
        record: { ...record, status: 'approved' },
      },
    ];
  });
  const result = await listMyBaRecords('andre', 'verification');
  assert.deepEqual(
    result.map((item) => item.id),
    [1, 4]
  );
  const mapping = options.include
    .find((item) => item.association === 'record')
    .include.find((item) => item.association === 'mapping');
  assert.equal(mapping.include[0].where.user_id, 'andre');
});
