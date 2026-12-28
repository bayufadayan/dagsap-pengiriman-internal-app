import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { Op } from 'sequelize';

import db from '#database/models/index';
import { getRecord, listRecords, saveResponse, submitRecord } from '#modules/branch-audit-reports/bar-record/bar-record.service';
import { locationArea, matchesArea, responseRoleIds, viewScopes, visibleRoleIds } from '#modules/branch-audit-reports/bar-record/bar-record-access';
import { saveRoleSettings } from '#modules/branch-audit-reports/bar-role/bar-role.service';

afterEach(() => mock.restoreAll());

const transaction = { LOCK: { UPDATE: 'UPDATE' } };
const model = (values) => ({
  ...values,
  async update(data) { Object.assign(this, data); return this; },
});

test('area mengikuti lokasi dan akses pantau mengikuti area keanggotaan role', () => {
  const members = [
    { bar_role_id: 1, area: 'barat' },
    { bar_role_id: 2, area: 'all' },
    { bar_role_id: 3, area: 'timur' },
  ];
  assert.equal(locationArea(' Barat '), 'barat');
  assert.equal(locationArea('lainnya'), null);
  assert.equal(matchesArea('barat', null), false);
  assert.deepEqual(responseRoleIds(members, 'barat'), [1, 2]);
  assert.deepEqual(responseRoleIds(members, 'timur'), [2, 3]);
  const scopes = viewScopes(members, [
    { role_id: 1, visible_role_id: 10 }, { role_id: 3, visible_role_id: 20 },
    { role_id: 4, visible_role_id: 30 },
  ]);
  assert.deepEqual(visibleRoleIds(scopes, 'barat'), [10]);
  assert.deepEqual(visibleRoleIds(scopes, 'timur'), [20]);
});

test('PIC area yang sama berbagi tugas dan tanggapan kedua tidak menimpa hasil pertama', async () => {
  const record = model({ status: 'WAITING_RESPONSE', location_area: 'barat' });
  const sections = [
    model({ response_role_id: 1, response_id: null }),
    model({ response_role_id: 2, response_id: null }),
  ];
  let area = 'barat';
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 1, area }]);
  mock.method(db.BarRecordSection, 'findAll', async () => sections);
  mock.method(db.BarRecordResponse, 'findOne', async () => null);
  mock.method(db.BarRecordResponse, 'create', async () => model({ id: 9 }));
  mock.method(db.User, 'findByPk', async () => ({ signature_url: 'signature' }));
  await saveResponse('budi', 1, 'Tanggapan pertama', true);
  assert.equal(sections[0].response_id, 9);
  await assert.rejects(saveResponse('andi', 1, 'Tanggapan kedua', true), /sudah ditanggapi/);
  area = 'timur';
  await assert.rejects(saveResponse('rina', 1, 'Salah area', true), /Tidak ada section/);
  assert.equal(sections[0].response_id, 9);
});

test('RSM hanya melihat section role yang dipilih dalam area keanggotaannya', async () => {
  let area = 'barat';
  mock.method(db.BarRecord, 'findByPk', async () => ({
    status: 'WAITING_RESPONSE', location_area: 'barat', auditor_id: 'auditor',
    get: () => ({ id: 1, status: 'WAITING_RESPONSE' }),
  }));
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 8, area, role: { code: 'rsm' } }]);
  mock.method(db.BarRoleViewRole, 'findAll', async () => [{ role_id: 8, visible_role_id: 1 }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [
    { id: 1, response_role_id: 1 }, { id: 2, response_role_id: 2 },
  ]);
  mock.method(db.BarRecordResponse, 'findAll', async () => []);
  mock.method(db.ImageManagement, 'findAll', async () => []);
  const result = await getRecord('rsm', 1);
  assert.deepEqual(result.sections.map((item) => item.id), [1]);
  assert.equal(result.can_respond, false);
  area = 'timur';
  await assert.rejects(getRecord('rsm', 1), /Akses laporan audit ditolak/);
});

test('pengajuan menolak lokasi tanpa area dan role tanpa PIC aktif', async () => {
  const record = model({ auditor_id: 'auditor', status: 'DRAFT', location_id: 'loc', type_id: 1,
    start_visit_date: '2026-12-01', end_visit_date: '2026-12-02' });
  let area = null;
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async () => [{ role: { code: 'auditor' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [{ section_id: 2, response_role_id: 1, report: 'Isi', recommendation: 'Saran' }]);
  mock.method(db.BarTypeSection, 'findAll', async () => [{ section_id: 2, response_role_id: 1 }]);
  mock.method(db.Location, 'findByPk', async () => ({ area }));
  await assert.rejects(submitRecord('auditor', 1), /Area lokasi/);
  area = 'Barat';
  await assert.rejects(submitRecord('auditor', 1), /Belum ada PIC aktif/);
  assert.equal(record.status, 'DRAFT');
});

test('role tidak dapat mengambil section yang masih dimiliki role lain', async () => {
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRole, 'findByPk', async () => ({ id: 1, code: 'pic' }));
  mock.method(db.BarRole, 'findOne', async () => null);
  mock.method(db.BarRole, 'findAll', async () => []);
  mock.method(db.BarTypeSection, 'findAll', async () => [{ id: 3, response_role_id: 2 }]);
  await assert.rejects(saveRoleSettings(1, {
    code: 'pic', name: 'PIC', section_ids: [3], visible_role_ids: [], members: [],
  }), /sudah ditangani role lain/);
});

test('pengajuan memakai role terbaru dan menyimpan area lokasi pada laporan', async () => {
  const record = model({ auditor_id: 'auditor', status: 'DRAFT', location_id: 'loc', type_id: 1,
    start_visit_date: '2026-12-01', end_visit_date: '2026-12-02' });
  const section = model({ section_id: 2, response_role_id: 3, report: 'Isi', recommendation: 'Saran' });
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarRecord, 'findByPk', async () => record);
  mock.method(db.BarUserRole, 'findAll', async (options) => options.include?.[0]?.association === 'user'
    ? [{ bar_role_id: 4 }] : [{ role: { code: 'auditor' } }]);
  mock.method(db.BarRecordSection, 'findAll', async () => [section]);
  mock.method(db.BarTypeSection, 'findAll', async () => [{ section_id: 2, response_role_id: 4 }]);
  mock.method(db.Location, 'findByPk', async () => ({ area: 'Timur' }));
  await submitRecord('auditor', 1);
  assert.equal(record.location_area, 'timur');
  assert.equal(record.status, 'WAITING_RESPONSE');
  assert.equal(section.response_role_id, 4);
});

test('daftar pantauan membatasi area dan role serta tidak mengirim URL tanda tangan', async () => {
  mock.method(db.BarUserRole, 'findAll', async () => [{ bar_role_id: 8, area: 'barat', role: { code: 'rsm' } }]);
  mock.method(db.BarRoleViewRole, 'findAll', async () => [{ role_id: 8, visible_role_id: 1 }]);
  const query = mock.method(db.BarRecord, 'findAll', async () => []);
  await listRecords('rsm', { view: 'monitoring' });
  const options = query.mock.calls[0].arguments[0];
  assert.deepEqual(options.where[Op.or], [{ '$sections.response_role_id$': 1, location_area: 'barat' }]);
  assert.ok(options.attributes.exclude.includes('auditor_signature_url'));
});
