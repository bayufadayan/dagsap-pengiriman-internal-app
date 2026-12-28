import assert from 'node:assert/strict';
import { test } from 'node:test';

import migration from '../src/database/migrations/20261229000000-add-bar-role-areas.cjs';

const sequelize = {
  INTEGER: 'integer', DATE: 'date', NOW: 'now',
  ENUM: (...values) => values,
};

test('migration menambah area Semua dan mempertahankan data serta foreign key lama', async () => {
  const calls = [];
  const queryInterface = {
    addColumn: async (...args) => calls.push(['addColumn', ...args]),
    changeColumn: async (...args) => calls.push(['changeColumn', ...args]),
    createTable: async (...args) => calls.push(['createTable', ...args]),
    getForeignKeyReferencesForTable: async () => [{ columnName: 'response_role_id', constraintName: 'old_fk' }],
    removeConstraint: async (...args) => calls.push(['removeConstraint', ...args]),
    addConstraint: async (...args) => calls.push(['addConstraint', ...args]),
    showIndex: async () => [{ unique: true, name: 'old_unique',
      fields: [{ attribute: 'record_id' }, { attribute: 'user_id' }] }],
    addIndex: async (...args) => calls.push(['addIndex', ...args]),
    removeIndex: async (...args) => calls.push(['removeIndex', ...args]),
    sequelize: { query: async (sql) => calls.push(['query', sql]) },
  };
  await migration.up(queryInterface, sequelize);
  assert.equal(calls.find((call) => call[0] === 'addColumn' && call[1] === 'bar_user_role')[3].defaultValue, 'all');
  assert.equal(calls.find((call) => call[0] === 'changeColumn')[3].allowNull, true);
  assert.equal(calls.find((call) => call[0] === 'addConstraint')[2].references.table, 'bar_role');
  assert.ok(calls.findIndex((call) => call[0] === 'addIndex') < calls.findIndex((call) => call[0] === 'removeIndex'));
  assert.ok(!calls.some((call) => ['dropTable', 'removeColumn'].includes(call[0])));
});

test('rollback berhenti sebelum menghapus pengaturan baru', async () => {
  const queryInterface = { sequelize: { query: async () => [[{ found: 1 }]] } };
  await assert.rejects(migration.down(queryInterface, sequelize), /Rollback akan menghapus/);
});
