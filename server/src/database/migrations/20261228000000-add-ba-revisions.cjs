'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    for (const table of ['ba_approval_flow_step', 'ba_approval']) {
      await queryInterface.addColumn(table, 'can_request_revision', {
        type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false,
      });
      await queryInterface.addColumn(table, 'can_reject', {
        type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true,
      });
    }
    await queryInterface.addColumn('ba_record', 'revision_history', {
      type: Sequelize.JSON, allowNull: true,
    });
    await queryInterface.changeColumn('ba_record', 'status', {
      type: Sequelize.ENUM('draft', 'pending', 'approved', 'rejected', 'revision_requested'),
      allowNull: false,
      defaultValue: 'draft',
    });
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(
      "SELECT id FROM ba_record WHERE status = 'revision_requested' OR JSON_LENGTH(revision_history) > 0 LIMIT 1"
    );
    if (rows.length) throw new Error('Migration tidak dapat dibatalkan karena akan menghapus riwayat revisi BA');
    await queryInterface.changeColumn('ba_record', 'status', {
      type: Sequelize.ENUM('draft', 'pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'draft',
    });
    await queryInterface.removeColumn('ba_record', 'revision_history');
    for (const table of ['ba_approval', 'ba_approval_flow_step']) {
      await queryInterface.removeColumn(table, 'can_reject');
      await queryInterface.removeColumn(table, 'can_request_revision');
    }
  },
};
