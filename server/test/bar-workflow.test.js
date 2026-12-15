import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import {
  completeRecord,
  saveResponse,
  submitRecord,
} from '#modules/branch-audit-reports/bar-record/bar-record.service';

afterEach(() => mock.restoreAll());

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const model = (values) => ({
  ...values,
  async update(data) {
    Object.assign(this, data);
    return this;
  },
});

test('auditor tidak dapat submit jika salah satu section belum lengkap', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () =>
    model({
      auditor_id: 'bayu',
      status: 'DRAFT',
      location_id: 'bogor',
      start_visit_date: '2026-12-11',
      end_visit_date: '2026-12-13',
    })
  );
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [
    { report: 'Report', recommendation: '' },
  ]);

  await assert.rejects(submitRecord('bayu', 1), /wajib diisi/);
});

test('satu tanggapan PIC menghubungkan semua section yang belum ditanggapi', async () => {
  const record = model({ status: 'WAITING_RESPONSE' });
  const sections = [
    model({ response_role_id: 1, response_id: null }),
    model({ response_role_id: 1, response_id: null }),
  ];
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1 }]);
  mock.method(db.BarRecordSection, 'findAll', async () => sections);
  mock.method(db.BarRecordResponse, 'findOne', async () => null);
  mock.method(db.BarRecordResponse, 'create', async () => model({ id: 9 }));

  await saveResponse('andre', 1, 'Ditindaklanjuti', true);
  assert.deepEqual(
    sections.map((item) => item.response_id),
    [9, 9]
  );
  assert.equal(record.status, 'WAITING_REVIEW');
  await assert.rejects(
    saveResponse('komeng', 1, 'Tanggapan lain', true),
    /tidak menunggu tanggapan/
  );
});

test('hanya auditor pemilik dapat melakukan final submit', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () =>
    model({ auditor_id: 'bayu', status: 'WAITING_FINAL_SUBMIT' })
  );
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  await assert.rejects(completeRecord('andre', 1), /Akses auditor ditolak/);
});
