import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { decideBaApproval } from '#modules/berita-acara/ba-approval/ba-approval.service';
import {
  getBaPicMappingDetail,
  validateBaMappingSteps,
} from '#modules/berita-acara/ba-pic-mapping/ba-pic-mapping.service';
import {
  createBaRecord,
  getAvailableBaType,
  getBaRecordDetail,
} from '#modules/berita-acara/ba-record/ba-record.service';
import { createBaRecordSchema } from '#modules/berita-acara/ba-record/ba-record.validation';

afterEach(() => mock.restoreAll());

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const model = (values) => ({
  ...values,
  async update(data) {
    Object.assign(this, data);
    return this;
  },
});

function mockCreate(fields = [{ key: 'customer', label: 'Customer', type: 'string', required: true }]) {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BaUserRole, 'findOne', async () => ({ role: 'creator' }));
  mock.method(db.User, 'findByPk', async () => ({ is_active: true, signature_url: 'https://example.test/bayu.png' }));
  mock.method(db.BaType, 'findByPk', async () => ({
    id: '1',
    status: 'active',
    number_prefix: 'BA/PT.DEE/RFPJ/',
    fields,
  }));
  mock.method(db.BaApprovalFlow, 'findOne', async () => ({ id: '2' }));
  mock.method(db.BaApprovalFlow, 'findByPk', async () => ({
    id: '2',
    status: 'active',
    is_default: true,
  }));
  mock.method(db.BaPicMapping, 'findOne', async () => ({ id: '3' }));
  mock.method(db.BaPicMapping, 'findByPk', async () => ({
    id: '3',
    status: 'active',
    is_default: true,
  }));
  mock.method(db.BaPicMappingStep, 'findAll', async () => [
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => [
    { id: '4', sequence: 1, role: 'creator' },
    { id: '5', sequence: 2, role: 'verificator' },
  ]);
  mock.method(db.BaRecord, 'findAll', async () => []);
  mock.method(db.BaRecord, 'create', async (values) => ({ id: '6', ...values }));
  mock.method(db.BaApproval, 'bulkCreate', async (items) => items);
}

test('Creator login mengajukan BA dan giliran pertama diberikan ke verifikator', async () => {
  mockCreate();
  const result = await createBaRecord('bayu', {
    ba_type_id: '1',
    ba_number: 'nomor dari client diabaikan',
    field_values: { customer: 'Dagsap' },
  });
  assert.equal(result.creator_id, 'bayu');
  assert.match(result.ba_number, /^BA\/PT\.DEE\/RFPJ\/\d{2}00001$/);
  assert.match(result.ba_number_sequence, /^\d{2}00001$/);
  assert.equal(result.status, 'pending');
  assert.equal(result.ba_pic_mapping_id, '3');
  const approvals = db.BaApproval.bulkCreate.mock.calls[0].arguments[0];
  assert.deepEqual(
    approvals.map((item) => item.status),
    ['approved', 'pending']
  );
  assert.deepEqual(approvals.map((item) => item.signature_url), [
    'https://example.test/bayu.png', null,
  ]);
  const checkedUsers = db.User.findByPk.mock.calls.map((call) => call.arguments[0]);
  assert.ok(checkedUsers.includes('bayu'));
  assert.ok(!checkedUsers.includes('old_creator'));
});

test('izin tindakan step disimpan pada approval BA saat diajukan', async () => {
  mockCreate();
  db.BaApprovalFlowStep.findAll.mock.mockImplementation(async () => [
    { id: '4', sequence: 1, role: 'creator' },
    { id: '5', sequence: 2, role: 'verificator', can_request_revision: true, can_reject: false },
  ]);
  await createBaRecord('bayu', { ba_type_id: '1', field_values: { customer: 'Dagsap' } });
  const approvals = db.BaApproval.bulkCreate.mock.calls[0].arguments[0];
  assert.equal(approvals[1].can_request_revision, true);
  assert.equal(approvals[1].can_reject, false);
});

test('field wajib dan field asing ditolak, nomor BA lama dari client diabaikan', async () => {
  mockCreate();
  await assert.rejects(
    createBaRecord('bayu', { ba_type_id: '1', ba_number: 'BA-001', field_values: {} }),
    /wajib diisi/
  );
  await assert.rejects(
    createBaRecord('bayu', {
      ba_type_id: '1',
      ba_number: 'BA-001',
      field_values: { customer: 'A', lain: 'B' },
    }),
    /tidak sesuai/
  );
  assert.equal(createBaRecordSchema.safeParse({ ba_type_id: 1, field_values: {} }).success, true);
  assert.equal(
    createBaRecordSchema.safeParse({ ba_type_id: 1, ba_number: '', field_values: {} }).success,
    true
  );
});

test('nomor otomatis melanjutkan urutan dan mencoba ulang saat nomor bentrok', async () => {
  mockCreate();
  const yearPrefix = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
    .format(new Date())
    .slice(-2);
  let numberLookups = 0;
  db.BaRecord.findAll.mock.mockImplementation(async () => {
    numberLookups += 1;
    return numberLookups === 1 ? [] : [{ ba_number_sequence: `${yearPrefix}00123` }];
  });
  let createAttempts = 0;
  db.BaRecord.create.mock.mockImplementation(async (values) => {
    createAttempts += 1;
    if (createAttempts === 1) {
      const error = new Error('Nomor sudah digunakan');
      error.name = 'SequelizeUniqueConstraintError';
      error.errors = [{ path: 'ba_number_sequence' }];
      throw error;
    }
    return { id: '6', ...values };
  });

  const result = await createBaRecord('bayu', {
    ba_type_id: '1',
    field_values: { customer: 'Dagsap' },
  });
  assert.equal(result.ba_number, `BA/PT.DEE/RFPJ/${yearPrefix}00124`);
  assert.equal(createAttempts, 2);
});

test('dropdown menerima nilai opsi yang dikonfigurasi', async () => {
  const fields = [{
    key: 'decision', label: 'Keputusan', type: 'select', required: true,
    options: ['Setuju', 'Tolak'],
  }];
  mockCreate(fields);
  const result = await createBaRecord('bayu', {
    ba_type_id: '1', ba_number: 'BA-002', field_values: { decision: 'Setuju' },
  });
  assert.equal(result.status, 'pending');
});

test('dropdown menolak nilai di luar opsi yang dikonfigurasi', async () => {
  const fields = [{
    key: 'decision', label: 'Keputusan', type: 'select', required: true,
    options: ['Setuju', 'Tolak'],
  }];
  mockCreate(fields);
  await assert.rejects(createBaRecord('bayu', {
    ba_type_id: '1', ba_number: 'BA-003', field_values: { decision: 'Mungkin' },
  }), /Pilihan Keputusan tidak valid/);
});

test('Creator wajib memiliki tanda tangan sebelum mengajukan', async () => {
  mockCreate();
  db.User.findByPk.mock.mockImplementation(async () => ({ is_active: true, signature_url: null }));
  await assert.rejects(
    createBaRecord('bayu', { ba_type_id: '1', ba_number: 'BA-001', field_values: { customer: 'A' } }),
    /tanda tangan di Profil/
  );
});

test('mapping hanya menetapkan Verifikator dan mengabaikan PIC Creator lama', async () => {
  let flowSteps = [
    { id: '4', role: 'creator' },
    { id: '5', role: 'verificator' },
  ];
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => flowSteps);
  mock.method(db.User, 'findByPk', async (id) => ({ id, is_active: true }));
  mock.method(db.BaUserRole, 'findOne', async ({ where }) => ({ role: where.role }));
  const assignments = await validateBaMappingSteps('2', [
    { ba_approval_flow_step_id: '4', user_id: 'old_creator' },
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  assert.deepEqual(assignments, [{ ba_approval_flow_step_id: '5', user_id: 'pic' }]);
  assert.deepEqual(
    db.User.findByPk.mock.calls.map((call) => call.arguments[0]),
    ['pic']
  );
  flowSteps = [{ id: '4', role: 'creator' }];
  assert.deepEqual(await validateBaMappingSteps('2', []), []);
});

test('preview type menampilkan creator login dan PIC dari mapping', async () => {
  const flowSteps = [
    { id: '4', sequence: 1, role: 'creator', label: 'Dibuat', position: 'Auditor' },
    { id: '5', sequence: 2, role: 'verificator', label: 'Diketahui', position: 'Manager' },
  ];
  mock.method(db.BaApprovalFlow, 'findOne', async () => ({ id: '2', status: 'active' }));
  mock.method(db.BaPicMapping, 'findOne', async () => ({ id: '3', status: 'active' }));
  mock.method(db.BaPicMappingStep, 'findAll', async () => [
    {
      ba_approval_flow_step_id: '5',
      user_id: 'pic',
      user: { id: 'pic', name: 'Andre' },
    },
  ]);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => flowSteps);
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  mock.method(db.User, 'findByPk', async (id) => ({
    id,
    name: id === 'bayu' ? 'Bayu' : 'Andre',
    is_active: true,
  }));
  mock.method(db.BaUserRole, 'findOne', async ({ where }) => ({ role: where.role }));
  mock.method(db.BaType, 'findOne', async () => ({
    id: '1',
    code: 'BA-001',
    name: 'Berita Acara',
    number_prefix: 'BA/PT.DEE/RFPJ/',
    is_document_template: true,
    template_url: 'https://example.test/template.docx',
    fields: [],
  }));
  const yearPrefix = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
    .format(new Date())
    .slice(-2);
  mock.method(db.BaRecord, 'findAll', async () => [
    { ba_number_sequence: `${yearPrefix}00123` },
  ]);

  const result = await getAvailableBaType('bayu', '1');
  assert.deepEqual(
    result.approval_steps.map(({ name }) => name),
    ['Bayu', 'Andre']
  );
  assert.equal(result.next_ba_number, `BA/PT.DEE/RFPJ/${yearPrefix}00124`);
});

test('detail mapping tidak menampilkan PIC Creator lama', async () => {
  mock.method(db.BaPicMappingStep, 'findAll', async () => [
    { ba_approval_flow_step_id: '4', user_id: 'old_creator' },
    { ba_approval_flow_step_id: '5', user_id: 'pic' },
  ]);
  mock.method(db.BaApprovalFlowStep, 'findAll', async () => [
    { id: '4', role: 'creator' },
    { id: '5', role: 'verificator' },
  ]);
  const detail = await getBaPicMappingDetail({ id: '3', ba_approval_flow_id: '2' });
  assert.deepEqual(
    detail.steps.map(({ ba_approval_flow_step_id }) => ba_approval_flow_step_id),
    ['5']
  );
});

test('hanya creator atau PIC yang sudah mendapatkan giliran dapat melihat detail', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'verificator' }]);
  mock.method(db.BaRecord, 'findByPk', async () => ({
    id: '1',
    creator_id: 'creator',
    status: 'pending',
    approvals: [
      {
        id: '2',
        status: 'waiting',
        ba_approval_flow_step_id: '3',
        flowStep: { role: 'verificator', sequence: 2 },
      },
    ],
    mapping: { steps: [{ ba_approval_flow_step_id: '3', user_id: 'pic' }] },
  }));
  await assert.rejects(getBaRecordDetail('pic', '1'), (error) => error.statusCode === 403);
});

function mockDecision({
  decision = 'approved',
  assigned = true,
  approvalStatus = 'pending',
  hasNext = true,
} = {}) {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BaUserRole, 'findOne', async () => ({ role: 'verificator' }));
  mock.method(db.User, 'findByPk', async () => ({ is_active: true, signature_url: 'https://example.test/pic.png' }));
  const record = model({ id: '1', status: 'pending', ba_pic_mapping_id: '8' });
  const approval = model({
    id: '2',
    ba_record_id: '1',
    ba_approval_flow_step_id: '3',
    status: approvalStatus,
  });
  const current = { ...approval, flowStep: { id: '3', sequence: 2, role: 'verificator' } };
  const next = model({
    id: '4',
    status: 'waiting',
    flowStep: { id: '5', sequence: 3, role: 'verificator' },
  });
  const later = model({
    id: '6',
    status: 'waiting',
    flowStep: { id: '7', sequence: 4, role: 'verificator' },
  });
  mock.method(db.BaRecord, 'findByPk', async () => record);
  mock.method(db.BaApproval, 'findByPk', async () => approval);
  mock.method(db.BaPicMappingStep, 'findOne', async () => (assigned ? {} : null));
  mock.method(db.BaApproval, 'findAll', async () => [
    { status: 'approved', flowStep: { sequence: 1 } },
    current,
    ...(hasNext ? [next, later] : []),
  ]);
  return { record, approval, next, later, decision };
}

test('approve berpindah ke step berikutnya atau menyelesaikan BA', async () => {
  const fixture = mockDecision();
  await decideBaApproval('pic', '2', 'approved');
  assert.equal(fixture.approval.status, 'approved');
  assert.equal(fixture.approval.signature_url, 'https://example.test/pic.png');
  assert.equal(fixture.next.status, 'pending');
  assert.equal(fixture.record.status, 'pending');
  mock.restoreAll();
  const last = mockDecision({ hasNext: false });
  await decideBaApproval('pic', '2', 'approved');
  assert.equal(last.record.status, 'approved');
});

test('reject menolak otomatis semua step setelahnya dan menghentikan BA', async () => {
  const fixture = mockDecision();
  await decideBaApproval('pic', '2', 'rejected');
  assert.equal(fixture.record.status, 'rejected');
  assert.equal(fixture.next.status, 'rejected');
  assert.equal(fixture.later.status, 'rejected');
  assert.equal(fixture.next.decided_at, undefined);
  mock.restoreAll();
  mockDecision({ assigned: false });
  await assert.rejects(
    decideBaApproval('other', '2', 'approved'),
    (error) => error.statusCode === 403
  );
});

test('Verificator wajib memiliki tanda tangan sebelum menyetujui', async () => {
  mockDecision();
  db.User.findByPk.mock.mockImplementation(async () => ({ is_active: true, signature_url: null }));
  await assert.rejects(decideBaApproval('pic', '2', 'approved'), /tanda tangan di Profil/);
});

test('approval yang bukan giliran atau sudah diproses ditolak', async () => {
  mockDecision({ approvalStatus: 'waiting' });
  await assert.rejects(
    decideBaApproval('pic', '2', 'approved'),
    (error) => error.statusCode === 409
  );
});

test('detail menunjukkan Creator yang mengajukan, bukan Creator pada mapping', async () => {
  mock.method(db.BaUserRole, 'findAll', async () => [{ role: 'creator' }]);
  mock.method(db.BaRecord, 'findByPk', async () => ({
    id: '1',
    creator_id: 'bayu',
    creator: { id: 'bayu', name: 'Bayu' },
    status: 'pending',
    approvals: [
      {
        id: '2',
        status: 'approved',
        ba_approval_flow_step_id: '3',
        flowStep: { role: 'creator', sequence: 1 },
      },
    ],
    mapping: {
      steps: [
        {
          ba_approval_flow_step_id: '3',
          user_id: 'old',
          user: { id: 'old', name: 'Lama' },
        },
      ],
    },
  }));
  const detail = await getBaRecordDetail('bayu', '1');
  assert.equal(detail.approvals[0].pic.id, 'bayu');
});
