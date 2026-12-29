'use strict';

async function changeRoleNullability(queryInterface, Sequelize, allowNull) {
  const table = 'bar_type_section';
  const keys = await queryInterface.getForeignKeyReferencesForTable(table);
  const roleKey = keys.find((key) => key.columnName === 'response_role_id');
  if (roleKey) await queryInterface.removeConstraint(table, roleKey.constraintName);
  await queryInterface.changeColumn(table, 'response_role_id', {
    type: Sequelize.INTEGER, allowNull,
  });
  await queryInterface.addConstraint(table, {
    fields: ['response_role_id'], type: 'foreign key', name: 'bar_type_section_response_role_fk',
    references: { table: 'bar_role', field: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT',
  });
}

module.exports = {
  async up(queryInterface, Sequelize) {
    const area = () => ({
      type: Sequelize.ENUM('all', 'barat', 'timur'),
      allowNull: false,
      defaultValue: 'all',
    });
    await queryInterface.addColumn('bar_user_role', 'area', area());
    await queryInterface.addColumn('bar_record', 'location_area', {
      type: Sequelize.ENUM('barat', 'timur'), allowNull: true,
    });
    await queryInterface.sequelize.query(`
      UPDATE bar_record AS r JOIN locations AS l ON l.id = r.location_id
      SET r.location_area = CASE LOWER(TRIM(l.area))
        WHEN 'barat' THEN 'barat' WHEN 'timur' THEN 'timur' ELSE NULL END
    `);
    await changeRoleNullability(queryInterface, Sequelize, true);
    await queryInterface.createTable('bar_role_view_role', {
      role_id: {
        type: Sequelize.INTEGER, allowNull: false, primaryKey: true,
        references: { model: 'bar_role', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      visible_role_id: {
        type: Sequelize.INTEGER, allowNull: false, primaryKey: true,
        references: { model: 'bar_role', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    const indexes = await queryInterface.showIndex('bar_record_response');
    const unique = indexes.find((index) => index.unique &&
      index.fields.map((field) => field.attribute).join(',') === 'record_id,user_id');
    await queryInterface.addIndex('bar_record_response', ['record_id', 'user_id'], {
      name: 'bar_response_record_user_lookup',
    });
    if (unique) await queryInterface.removeIndex('bar_record_response', unique.name);
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(`
      SELECT 1 FROM bar_user_role WHERE area <> 'all'
      UNION ALL SELECT 1 FROM bar_role_view_role
      UNION ALL SELECT 1 FROM bar_type_section WHERE response_role_id IS NULL
      UNION ALL SELECT 1 FROM bar_record_response GROUP BY record_id, user_id HAVING COUNT(*) > 1 LIMIT 1
    `);
    if (rows.length) throw new Error('Rollback akan menghapus pengaturan area atau akses BAR');
    await queryInterface.addIndex('bar_record_response', ['record_id', 'user_id'], { unique: true });
    await queryInterface.removeIndex('bar_record_response', 'bar_response_record_user_lookup');
    await queryInterface.dropTable('bar_role_view_role');
    await changeRoleNullability(queryInterface, Sequelize, false);
    await queryInterface.removeColumn('bar_record', 'location_area');
    await queryInterface.removeColumn('bar_user_role', 'area');
  },
};
