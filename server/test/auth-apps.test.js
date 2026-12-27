import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { getUserRolesAndLocation } from '#modules/auth/auth.helper';

afterEach(() => mock.restoreAll());

test('auth apps includes BA and assigned BAR role codes only when accessible', async () => {
  mock.method(db.Location, 'findByPk', async () => null);
  mock.method(db.UserRole, 'findAll', async () => []);
  mock.method(db.DriverAccess, 'findOne', async () => null);
  mock.method(db.BaUserRole, 'findAll', async ({ where }) =>
    where.user_id === 'both' ? [{ role: 'creator' }] : []
  );
  mock.method(db.BarUserRole, 'findAll', async (options) => {
    assert.equal(options.include[0].association, 'role');
    if (options.where.user_id === 'both') {
      return [{ role: { code: 'pic_sales' } }, { role: { code: 'pic_stock' } }];
    }
    if (options.where.user_id === 'bar') return [{ role: { code: 'auditor' } }];
    return [];
  });

  const user = { role: 'user', default_location_id: null };
  const both = await getUserRolesAndLocation({ ...user, id: 'both' });
  assert.deepEqual(both.apps, [
    { code: 'berita_acara', access: true, roles: ['creator'] },
    { code: 'branch_audit_reports', access: true, roles: ['pic_sales', 'pic_stock'] },
  ]);
  const bar = await getUserRolesAndLocation({ ...user, id: 'bar' });
  assert.deepEqual(bar.apps, [
    { code: 'branch_audit_reports', access: true, roles: ['auditor'] },
  ]);
  const none = await getUserRolesAndLocation({ ...user, id: 'none' });
  assert.deepEqual(none.apps, []);
});
